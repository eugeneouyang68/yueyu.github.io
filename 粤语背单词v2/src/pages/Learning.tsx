import { useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2, ArrowLeft, Star, Trash2, Lightbulb, CheckCircle2, XCircle } from 'lucide-react';
import { GoogleGenAI, Modality } from "@google/genai";
import { getAllWords } from '../data/words';
import { Word } from '../types';
import { cn } from '../lib/utils';

// Initialize Gemini AI
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export default function Learning() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const count = parseInt(searchParams.get('count') || '20', 10);

  // State
  const [queue, setQueue] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [incorrectCounts, setIncorrectCounts] = useState<Record<string, number>>({});
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [options, setOptions] = useState<Word[]>([]);
  const [isAudioLoading, setIsAudioLoading] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  // Get current word
  const currentWordId = queue[currentIndex];
  const allWords = useMemo(() => getAllWords(), []);
  const currentWord = useMemo(() => 
    allWords.find(w => w.id === currentWordId),
    [currentWordId, allWords]
  );

  // Initialize queue
  useEffect(() => {
    const all = getAllWords();
    const shuffled = [...all].sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, Math.min(count, shuffled.length));
    setQueue(selected.map(w => w.id));
  }, [count]);

  // Generate options for the current word
  const generateOptions = useCallback((word: Word) => {
    const all = getAllWords();
    const others = all.filter(w => w.id !== word.id);
    const shuffledOthers = others.sort(() => Math.random() - 0.5).slice(0, 3);
    const allOptions = [word, ...shuffledOthers].sort(() => Math.random() - 0.5);
    setOptions(allOptions);
  }, []);

  useEffect(() => {
    if (currentWord) {
      generateOptions(currentWord);
      setSelectedOption(null);
      setIsCorrect(null);
      playAudio(currentWord.cantonese);
    }
  }, [currentWord, generateOptions]);

  // TTS Function
  const playAudio = async (text: string) => {
    if (isAudioLoading) return;
    setIsAudioLoading(true);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: `粤语发音: ${text}` }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' }, // Kore is usually good for Asian languages
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        const binary = atob(base64Audio);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          bytes[i] = binary.charCodeAt(i);
        }
        const blob = new Blob([bytes], { type: 'audio/wav' });
        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);
        audio.play();
      }
    } catch (error) {
      console.error("TTS Error:", error);
    } finally {
      setIsAudioLoading(false);
    }
  };

  const handleOptionClick = (optionIndex: number) => {
    if (selectedOption !== null) return;

    const selectedWord = options[optionIndex];
    const correct = selectedWord.id === currentWordId;

    setSelectedOption(optionIndex);
    setIsCorrect(correct);

    if (correct) {
      // If it was an incorrect word being reviewed, check if it needs more reviews
      if (incorrectCounts[currentWordId] > 0) {
        setIncorrectCounts(prev => ({
          ...prev,
          [currentWordId]: prev[currentWordId] - 1
        }));
      }
      
      // Move to next word after a delay
      setTimeout(() => {
        if (currentIndex < queue.length - 1) {
          setCurrentIndex(prev => prev + 1);
        } else {
          // Finished!
          setIsFinished(true);
        }
      }, 1000);
    } else {
      // Incorrect!
      // Add this word back to the queue 3 times at intervals
      const newQueue = [...queue];
      const insertPositions = [currentIndex + 2, currentIndex + 5, currentIndex + 8];
      
      insertPositions.forEach(pos => {
        if (pos < newQueue.length) {
          newQueue.splice(pos, 0, currentWordId);
        } else {
          newQueue.push(currentWordId);
        }
      });

      setQueue(newQueue);
      setIncorrectCounts(prev => ({
        ...prev,
        [currentWordId]: (prev[currentWordId] || 0) + 3
      }));

      // Still move to next word after a delay to keep the flow
      setTimeout(() => {
        if (currentIndex < queue.length - 1) {
          setCurrentIndex(prev => prev + 1);
        }
      }, 1500);
    }
  };

  if (isFinished) {
    return (
      <div className="flex flex-col items-center justify-center space-y-8 text-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="rounded-full bg-emerald-500/20 p-8"
        >
          <CheckCircle2 className="h-24 w-24 text-emerald-500" />
        </motion.div>
        <div className="space-y-2">
          <h2 className="text-4xl font-light tracking-widest">学习完成</h2>
          <p className="text-white/40">YOU HAVE COMPLETED YOUR SESSION</p>
        </div>
        <button 
          onClick={() => navigate('/')}
          className="rounded-full bg-white px-12 py-4 text-sm font-bold uppercase tracking-widest text-black transition-all hover:scale-105 active:scale-95"
        >
          返回首页
        </button>
      </div>
    );
  }

  if (!currentWord) return null;

  return (
    <div className="flex min-h-[80vh] flex-col">
      {/* Header */}
      <div className="flex items-center justify-between pb-12">
        <div className="flex items-center space-x-4">
          <button onClick={() => navigate('/')} className="rounded-full p-2 hover:bg-white/10">
            <ArrowLeft className="h-6 w-6" />
          </button>
          <span className="text-sm font-medium tracking-widest opacity-60">
            {currentIndex + 1} / {queue.length}
          </span>
        </div>
        <div className="flex items-center space-x-6 opacity-60">
          <Lightbulb className="h-5 w-5 cursor-pointer hover:text-white" />
          <Star className="h-5 w-5 cursor-pointer hover:text-white" />
          <Trash2 className="h-5 w-5 cursor-pointer hover:text-white" />
        </div>
      </div>

      {/* Word Display */}
      <div className="flex flex-1 flex-col items-center justify-center space-y-12">
        <div className="text-center space-y-4">
          <motion.h2 
            key={currentWord.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-6xl font-medium tracking-tight md:text-8xl"
          >
            {currentWord.cantonese}
          </motion.h2>
          <div className="flex items-center justify-center space-x-3">
            <span className="text-xl font-light text-white/40">{currentWord.jyutping}</span>
            <button 
              onClick={() => playAudio(currentWord.cantonese)}
              disabled={isAudioLoading}
              className={cn(
                "rounded-full bg-white/10 p-2 transition-all hover:bg-white/20",
                isAudioLoading && "animate-pulse opacity-50"
              )}
            >
              <Volume2 className="h-5 w-5" />
            </button>
          </div>
        </div>

        <p className="text-sm font-light text-white/40 tracking-widest">
          先回想词义再选择，想不起来「看答案」
        </p>

        {/* Options */}
        <div className="grid w-full max-w-2xl grid-cols-1 gap-4">
          {options.map((option, idx) => (
            <motion.button
              key={`${currentWord.id}-${idx}`}
              whileHover={{ scale: selectedOption === null ? 1.01 : 1 }}
              whileTap={{ scale: selectedOption === null ? 0.98 : 1 }}
              onClick={() => handleOptionClick(idx)}
              className={cn(
                "relative flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-6 text-left transition-all backdrop-blur-md",
                selectedOption === idx && isCorrect === true && "border-emerald-500/50 bg-emerald-500/20",
                selectedOption === idx && isCorrect === false && "border-rose-500/50 bg-rose-500/20",
                selectedOption !== null && option.id === currentWordId && isCorrect === false && "border-emerald-500/30 bg-emerald-500/10"
              )}
            >
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-widest text-white/40">
                  {idx + 1}.
                </span>
                <p className="text-lg font-light">{option.meaning}</p>
              </div>
              
              <div className="flex items-center space-x-3">
                {selectedOption === idx && (
                  isCorrect ? <CheckCircle2 className="h-6 w-6 text-emerald-500" /> : <XCircle className="h-6 w-6 text-rose-500" />
                )}
                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 text-xs font-bold opacity-40">
                  {idx + 1}
                </span>
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-center pt-12">
        <div className="flex items-center space-x-2 text-white/20">
          <span className="text-[10px] uppercase tracking-[0.3em]">空格</span>
          <div className="h-4 w-[1px] bg-white/10 mx-2" />
          <span className="text-xs font-medium uppercase tracking-widest">继续</span>
        </div>
      </div>
    </div>
  );
}
