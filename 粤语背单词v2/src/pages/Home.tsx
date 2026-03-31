import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Settings, Play, Plus, BookOpen } from 'lucide-react';
import AddWordModal from '../components/AddWordModal';
import TranslationSearch from '../components/TranslationSearch';
import { getAllWords, getCustomWords } from '../data/words';

export default function Home() {
  const [wordCount, setWordCount] = useState(20);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [stats, setStats] = useState({ total: 0, custom: 0 });
  const navigate = useNavigate();

  const updateStats = () => {
    const all = getAllWords();
    const custom = getCustomWords();
    setStats({ total: all.length, custom: custom.length });
  };

  useEffect(() => {
    updateStats();
  }, []);

  const handleStart = () => {
    navigate(`/learn?count=${wordCount}`);
  };

  const handleAddSuccess = () => {
    updateStats();
  };

  return (
    <div className="flex flex-col items-center space-y-12 text-center">
      <TranslationSearch onUpdate={updateStats} />
      
      <header className="space-y-4">
        <motion.h1 
          className="text-6xl font-black tracking-widest md:text-8xl font-serif-sc"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1 }}
        >
          粤语学习
        </motion.h1>
        <p className="text-lg font-light text-white/60 tracking-widest">
          CANTONESE VOCABULARY
        </p>
      </header>

      <div className="grid w-full max-w-2xl grid-cols-1 gap-6 md:grid-cols-2">
        <div className="flex flex-col items-center justify-center space-y-6 rounded-3xl bg-white/10 p-8 backdrop-blur-xl border border-white/10">
          <div className="flex items-center space-y-2 flex-col">
            <Settings className="h-6 w-6 text-white/40" />
            <h2 className="text-sm font-medium uppercase tracking-widest text-white/60">默认背词数</h2>
          </div>
          <div className="flex items-center space-x-6">
            <button 
              onClick={() => setWordCount(Math.max(1, wordCount - 1))}
              className="h-10 w-10 rounded-full border border-white/20 flex items-center justify-center hover:bg-white/10 transition-colors"
            >
              -
            </button>
            <input 
              type="number"
              value={wordCount}
              onChange={(e) => {
                const val = parseInt(e.target.value);
                if (!isNaN(val)) {
                  setWordCount(Math.max(1, Math.min(stats.total, val)));
                } else if (e.target.value === '') {
                  setWordCount(0); // Allow clearing temporarily
                }
              }}
              onBlur={() => {
                if (wordCount < 1) setWordCount(1);
              }}
              className="text-4xl font-light bg-transparent border-none outline-none w-20 text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
            <button 
              onClick={() => setWordCount(Math.min(stats.total, wordCount + 1))}
              className="h-10 w-10 rounded-full border border-white/20 flex items-center justify-center hover:bg-white/10 transition-colors"
            >
              +
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <button 
            onClick={handleStart}
            className="group flex flex-col items-center justify-center space-y-4 rounded-3xl bg-white text-black p-6 transition-all hover:scale-[1.02] active:scale-95"
          >
            <div className="flex items-center space-y-1 flex-col">
              <Play className="h-5 w-5" />
              <h2 className="text-sm font-bold uppercase tracking-widest">开始学习</h2>
            </div>
            <p className="text-[10px] font-medium opacity-60">START LEARNING</p>
          </button>

          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="group flex flex-col items-center justify-center space-y-4 rounded-3xl bg-white/10 text-white p-6 transition-all hover:scale-[1.02] active:scale-95 border border-white/10 backdrop-blur-md"
          >
            <div className="flex items-center space-y-1 flex-col">
              <Plus className="h-5 w-5 text-white/60" />
              <h2 className="text-sm font-bold uppercase tracking-widest">添加新词</h2>
            </div>
            <p className="text-[10px] font-medium opacity-40 uppercase tracking-widest">Add New Word</p>
          </button>
        </div>
      </div>

      <footer className="flex items-center space-x-8 pt-12">
        <div className="flex flex-col items-center space-y-1">
          <span className="text-2xl font-light">{stats.total}</span>
          <span className="text-[10px] uppercase tracking-widest text-white/40">Total</span>
        </div>
        <div className="h-8 w-[1px] bg-white/10" />
        <div className="flex flex-col items-center space-y-1">
          <span className="text-2xl font-light">{stats.custom}</span>
          <span className="text-[10px] uppercase tracking-widest text-white/40">Custom</span>
        </div>
      </footer>

      <AddWordModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        onSuccess={handleAddSuccess}
      />
    </div>
  );
}
