import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Sparkles, Loader2, Plus } from 'lucide-react';
import { GoogleGenAI, Type } from "@google/genai";
import { saveCustomWords } from '../data/words';
import { Word } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

interface AddWordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AddWordModal({ isOpen, onClose, onSuccess }: AddWordModalProps) {
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAdd = async () => {
    if (!input.trim()) return;
    
    setIsProcessing(true);
    setError(null);

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Parse this Cantonese word input and return a JSON array of objects. 
        The input may contain multiple words, one per line or separated by punctuation.
        Input: "${input}"
        
        Example input: 
        早上好：早晨（zou2 san4）
        晚安：早唞（zou2 tau2）
        
        Expected JSON format:
        [
          {
            "cantonese": "早晨",
            "jyutping": "zou2 san4",
            "meaning": "早上好"
          },
          {
            "cantonese": "早唞",
            "jyutping": "zou2 tau2",
            "meaning": "晚安"
          }
        ]
        
        If any information is missing for a word, use your knowledge of Cantonese to fill it in.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                cantonese: { type: Type.STRING },
                jyutping: { type: Type.STRING },
                meaning: { type: Type.STRING },
              },
              required: ["cantonese", "jyutping", "meaning"],
            },
          },
        },
      });

      const results = JSON.parse(response.text);
      if (!Array.isArray(results)) {
        throw new Error("Invalid response format");
      }

      const newWords: Word[] = results.map((result: any, index: number) => ({
        id: (Date.now() + index).toString(),
        ...result,
      }));

      saveCustomWords(newWords);
      setInput('');
      onSuccess();
      onClose();
    } catch (err) {
      console.error(err);
      setError('无法识别单词，请尝试更清晰的格式（例如：每行一个单词）');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-lg overflow-hidden rounded-3xl bg-[#1a1a1a] p-8 shadow-2xl border border-white/10"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-medium tracking-widest">添加新词</h3>
              <button onClick={onClose} className="rounded-full p-2 hover:bg-white/10">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest text-white/40">输入单词信息</label>
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="例如：耍赖：赖猫（laai6 maau1）"
                  className="w-full rounded-2xl bg-white/5 p-4 text-lg font-light outline-none border border-white/5 focus:border-white/20 transition-all min-h-[120px] resize-none"
                />
              </div>

              {error && (
                <p className="text-xs text-rose-500">{error}</p>
              )}

              <button
                onClick={handleAdd}
                disabled={isProcessing || !input.trim()}
                className="group relative w-full overflow-hidden rounded-2xl bg-white p-4 text-black transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50 disabled:hover:scale-100"
              >
                <div className="relative z-10 flex items-center justify-center space-x-2 font-bold uppercase tracking-widest">
                  {isProcessing ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      <span>智能识别中...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-5 w-5" />
                      <span>智能添加</span>
                    </>
                  )}
                </div>
              </button>
              
              <p className="text-center text-[10px] text-white/20 uppercase tracking-[0.2em]">
                AI 将自动提取粤语词汇、拼音和释义
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
