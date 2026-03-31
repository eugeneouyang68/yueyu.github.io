import { useState, useEffect, useRef } from 'react';
import { Search, ArrowLeftRight, Plus, Trash2, Loader2, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";
import { Word } from '../types';
import { saveCustomWord, getCustomWords, removeCustomWord } from '../data/words';
import { cn } from '../lib/utils';

interface TranslationResult {
  word: string;
  jyutping: string;
  meaning: string;
}

export default function TranslationSearch({ onUpdate }: { onUpdate?: () => void }) {
  const [query, setQuery] = useState('');
  const [isCantoneseToChinese, setIsCantoneseToChinese] = useState(true);
  const [result, setResult] = useState<TranslationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const translate = async (text: string) => {
    if (!text.trim()) {
      setResult(null);
      return;
    }

    setIsLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const prompt = isCantoneseToChinese 
        ? `Translate the following Cantonese word/phrase to Standard Chinese. 
           Provide the translation in JSON format with keys: "word" (the original Cantonese), "jyutping" (the Jyutping romanization), and "meaning" (the Standard Chinese translation).
           Word: "${text}"`
        : `Translate the following Standard Chinese word/phrase to Cantonese. 
           Provide the translation in JSON format with keys: "word" (the Cantonese equivalent), "jyutping" (the Jyutping romanization), and "meaning" (the original Standard Chinese).
           Word: "${text}"`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        }
      });

      const data = JSON.parse(response.text || '{}');
      setResult(data);
      
      // Check if already saved
      const customWords = getCustomWords();
      const exists = customWords.some(w => 
        (isCantoneseToChinese ? w.cantonese === data.word : w.meaning.includes(data.meaning))
      );
      setIsSaved(exists);
    } catch (error) {
      console.error("Translation error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      if (query) translate(query);
    }, 800);
    return () => clearTimeout(timer);
  }, [query, isCantoneseToChinese]);

  const handleSave = () => {
    if (!result) return;
    
    const newWord: Word = {
      id: Date.now().toString(),
      cantonese: result.word,
      jyutping: result.jyutping,
      meaning: result.meaning,
    };
    
    saveCustomWord(newWord);
    setIsSaved(true);
    if (onUpdate) onUpdate();
  };

  const handleRemove = () => {
    if (!result) return;
    const customWords = getCustomWords();
    const wordToRemove = customWords.find(w => w.cantonese === result.word);
    if (wordToRemove) {
      removeCustomWord(wordToRemove.id);
      setIsSaved(false);
      if (onUpdate) onUpdate();
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto mb-8 relative z-50" ref={searchRef}>
      <div className={cn(
        "flex items-center space-x-4 p-2 rounded-full transition-all duration-300",
        "bg-white/5 backdrop-blur-xl border border-white/10",
        isFocused && "border-white/30 bg-white/10 ring-1 ring-white/20"
      )}>
        {/* Language Toggle */}
        <div className="flex items-center bg-black/20 rounded-full p-1 border border-white/5">
          <span className={cn(
            "px-4 py-1.5 text-xs font-medium transition-all rounded-full",
            isCantoneseToChinese ? "bg-white text-black" : "text-white/40"
          )}>
            粤语
          </span>
          <button 
            onClick={() => setIsCantoneseToChinese(!isCantoneseToChinese)}
            className="p-1.5 hover:bg-white/10 rounded-full transition-colors mx-1"
          >
            <ArrowLeftRight className="h-3.5 w-3.5 text-white/60" />
          </button>
          <span className={cn(
            "px-4 py-1.5 text-xs font-medium transition-all rounded-full",
            !isCantoneseToChinese ? "bg-white text-black" : "text-white/40"
          )}>
            中文
          </span>
        </div>

        {/* Search Input */}
        <div className="flex-1 flex items-center px-2">
          <Search className="h-4 w-4 text-white/30 mr-2" />
          <input 
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder={isCantoneseToChinese ? "输入粤语..." : "输入中文..."}
            className="bg-transparent border-none outline-none text-sm w-full placeholder:text-white/20"
          />
        </div>

        {isLoading && <Loader2 className="h-4 w-4 animate-spin text-white/40 mr-2" />}
      </div>

      {/* Results Dropdown */}
      <AnimatePresence>
        {result && query && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute top-full left-0 right-0 mt-3 p-6 rounded-3xl bg-white/10 backdrop-blur-2xl border border-white/10 shadow-2xl overflow-hidden"
          >
            <div className="flex justify-between items-start">
              <div className="space-y-2">
                <div className="flex items-baseline space-x-3">
                  <h3 className="text-3xl font-light">{result.word}</h3>
                  <span className="text-sm font-mono text-white/40">[{result.jyutping}]</span>
                </div>
                <p className="text-lg text-white/80 font-light">{result.meaning}</p>
              </div>

              <div className="flex space-x-2">
                {isSaved ? (
                  <button 
                    onClick={handleRemove}
                    className="p-3 rounded-2xl bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors border border-red-500/20"
                    title="移出单词本"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                ) : (
                  <button 
                    onClick={handleSave}
                    className="p-3 rounded-2xl bg-white text-black hover:bg-white/90 transition-colors flex items-center space-x-2"
                  >
                    <Plus className="h-5 w-5" />
                    <span className="text-xs font-bold uppercase tracking-widest">加入单词本</span>
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
