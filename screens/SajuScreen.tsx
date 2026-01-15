
import React, { useState, useEffect } from 'react';
import { Sparkles, Moon, Sun, Clock, User, Send, BrainCircuit, RefreshCw, Star } from 'lucide-react';
import { getSajuAdvice } from '../services/gemini';
import { storage } from '../services/storage';

const SajuScreen: React.FC = () => {
  const [birthDate, setBirthDate] = useState('1990-01-01');
  const [birthTime, setBirthTime] = useState('12:00');
  const [gender, setGender] = useState('male');
  const [isSolar, setIsSolar] = useState('양력');
  const [advice, setAdvice] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const loadSavedInfo = async () => {
      const saved = await storage.get<{date: string, time: string, gender: string, solar: string}>('user_birth_info');
      if (saved) {
        setBirthDate(saved.date);
        setBirthTime(saved.time);
        setGender(saved.gender);
        setIsSolar(saved.solar);
      }
      const savedAdvice = await storage.get<string>('last_saju_advice');
      if (savedAdvice) setAdvice(savedAdvice);
    };
    loadSavedInfo();
  }, []);

  const handleGetAdvice = async () => {
    setIsLoading(true);
    const info = { date: birthDate, time: birthTime, gender, solar: isSolar };
    await storage.set('user_birth_info', info);
    
    const res = await getSajuAdvice(info);
    setAdvice(res);
    await storage.set('last_saju_advice', res);
    setIsLoading(false);
  };

  return (
    <div className="p-4 space-y-6 pb-20 animate-in fade-in duration-700">
      {/* Title Header */}
      <div className="text-center space-y-2 pt-4">
        <div className="inline-flex p-3 bg-purple-100 rounded-full text-purple-600 mb-2">
          <Star size={28} className="animate-pulse" />
        </div>
        <h2 className="text-2xl font-black text-gray-800">나의 재물운 사주</h2>
        <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Financial Destiny Analysis</p>
      </div>

      {/* Input Section */}
      <div className="bg-white rounded-[2.5rem] p-6 shadow-xl border-4 border-purple-50 space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="flex items-center gap-1.5 text-[10px] font-black text-purple-400 uppercase ml-1">
              <Moon size={10} /> 생년월일
            </label>
            <input 
              type="date" 
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="w-full bg-gray-50 border-none rounded-2xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-purple-500 outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="flex items-center gap-1.5 text-[10px] font-black text-purple-400 uppercase ml-1">
              <Clock size={10} /> 태어난 시각
            </label>
            <input 
              type="time" 
              value={birthTime}
              onChange={(e) => setBirthTime(e.target.value)}
              className="w-full bg-gray-50 border-none rounded-2xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-purple-500 outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="flex items-center gap-1.5 text-[10px] font-black text-purple-400 uppercase ml-1">
              <User size={10} /> 성별
            </label>
            <div className="flex bg-gray-50 p-1 rounded-2xl">
              <button 
                onClick={() => setGender('male')}
                className={`flex-1 py-2 text-xs font-black rounded-xl transition-all ${gender === 'male' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-400'}`}
              >남성</button>
              <button 
                onClick={() => setGender('female')}
                className={`flex-1 py-2 text-xs font-black rounded-xl transition-all ${gender === 'female' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-400'}`}
              >여성</button>
            </div>
          </div>
          <div className="space-y-1">
            <label className="flex items-center gap-1.5 text-[10px] font-black text-purple-400 uppercase ml-1">
              <Sun size={10} /> 양력/음력
            </label>
            <div className="flex bg-gray-50 p-1 rounded-2xl">
              <button 
                onClick={() => setIsSolar('양력')}
                className={`flex-1 py-2 text-xs font-black rounded-xl transition-all ${isSolar === '양력' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-400'}`}
              >양력</button>
              <button 
                onClick={() => setIsSolar('음력')}
                className={`flex-1 py-2 text-xs font-black rounded-xl transition-all ${isSolar === '음력' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-400'}`}
              >음력</button>
            </div>
          </div>
        </div>

        <button 
          onClick={handleGetAdvice}
          disabled={isLoading}
          className={`w-full py-5 rounded-[2rem] font-black text-lg flex items-center justify-center gap-2 shadow-xl transition-all active:scale-95 ${
            isLoading ? 'bg-gray-100 text-gray-300' : 'bg-gradient-to-r from-purple-600 to-indigo-700 text-white shadow-purple-100'
          }`}
        >
          {isLoading ? <RefreshCw size={24} className="animate-spin" /> : <Sparkles size={24} />}
          {isLoading ? '운명 분석 중...' : '나의 재물운 풀이 보기'}
        </button>
      </div>

      {/* Result Section */}
      {advice && (
        <div className="bg-white rounded-[2.5rem] p-7 shadow-sm border border-gray-100 space-y-4 animate-in slide-in-from-bottom-4 duration-500">
          <div className="flex items-center gap-2 text-purple-700 font-black border-b border-purple-50 pb-3">
            <BrainCircuit size={20} />
            <h3>AI 사주 분석 결과</h3>
          </div>
          <div className="text-gray-700 text-sm leading-relaxed font-medium whitespace-pre-line bg-purple-50/30 p-4 rounded-3xl italic">
            "{advice}"
          </div>
          <div className="pt-2 text-center">
            <p className="text-[10px] font-bold text-gray-300">
              * 사주는 참고용이며, 실제 자산 관리는 가계부 내역을 바탕으로 신중히 결정하세요.
            </p>
          </div>
        </div>
      )}

      {/* Traditional Decoration Element */}
      <div className="flex justify-center opacity-10 py-4">
         <img src="https://api.iconify.design/game-icons:yin-yang.svg" className="w-24 h-24" alt="deco" />
      </div>
    </div>
  );
};

export default SajuScreen;
