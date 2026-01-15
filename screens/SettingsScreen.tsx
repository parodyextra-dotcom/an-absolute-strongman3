
import React, { useState } from 'react';
import { Download, Upload, Trash2, Plus, Info, ChevronRight, Check, Database, ListFilter } from 'lucide-react';
import { Categories, AppData } from '../types';
import { storage } from '../services/storage';

interface Props {
  categories: Categories;
  onUpdateCategories: (cats: Categories) => void;
  onImport: (data: any) => void;
}

const SettingsScreen: React.FC<Props> = ({ categories, onUpdateCategories, onImport }) => {
  const [newExpenseCat, setNewExpenseCat] = useState('');
  const [newIncomeCat, setNewIncomeCat] = useState('');

  const exportData = async () => {
    const data = {
      transactions: await storage.get('transactions'),
      goals: await storage.get('goals'),
      categories: await storage.get('categories'),
      bankBalances: await storage.get('bankBalances'),
      exportDate: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `절대강자-가계부-백업-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (confirm('현재 데이터를 덮어쓰고 백업 데이터를 불러올까요?')) {
          onImport(data);
        }
      } catch (err) {
        alert('잘못된 백업 파일입니다.');
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset input
  };

  const addCategory = (type: 'expense' | 'income') => {
    const name = type === 'expense' ? newExpenseCat.trim() : newIncomeCat.trim();
    if (!name) return;
    
    if (categories[type].includes(name)) {
      alert('이미 존재하는 카테고리입니다.');
      return;
    }

    onUpdateCategories({
      ...categories,
      [type]: [...categories[type], name]
    });

    if (type === 'expense') setNewExpenseCat('');
    else setNewIncomeCat('');
  };

  const removeCategory = (type: 'expense' | 'income', name: string) => {
    if (confirm(`'${name}' 카테고리를 삭제할까요?`)) {
      onUpdateCategories({
        ...categories,
        [type]: categories[type].filter(c => c !== name)
      });
    }
  };

  const resetAllData = () => {
    if (confirm('주의! 모든 가계부 내역과 목표 데이터가 삭제됩니다. 정말 초기화할까요?')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="p-4 space-y-6 pb-20">
      <div className="space-y-4">
        <h3 className="font-bold text-gray-800 px-1 flex items-center gap-2">
          <Database size={18} className="text-blue-600" />
          데이터 관리
        </h3>
        <div className="bg-white rounded-3xl border shadow-sm divide-y overflow-hidden">
          <button onClick={exportData} className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition text-left">
            <div className="flex items-center gap-3">
              <div className="bg-blue-50 p-2 rounded-xl text-blue-600"><Download size={20} /></div>
              <div>
                <p className="text-sm font-bold">백업 데이터 내보내기</p>
                <p className="text-[10px] text-gray-400">JSON 형식으로 모든 데이터 저장</p>
              </div>
            </div>
            <ChevronRight className="text-gray-300" size={18} />
          </button>
          <label className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition cursor-pointer">
            <div className="flex items-center gap-3">
              <div className="bg-emerald-50 p-2 rounded-xl text-emerald-600"><Upload size={20} /></div>
              <div>
                <p className="text-sm font-bold">백업 데이터 불러오기</p>
                <p className="text-[10px] text-gray-400">기존 데이터를 대체합니다</p>
              </div>
            </div>
            <input type="file" accept=".json" onChange={handleImport} className="hidden" />
            <ChevronRight className="text-gray-300" size={18} />
          </label>
          <button onClick={resetAllData} className="w-full flex items-center justify-between p-4 hover:bg-rose-50 transition text-left group">
            <div className="flex items-center gap-3">
              <div className="bg-rose-50 p-2 rounded-xl text-rose-600 group-hover:bg-rose-100"><Trash2 size={20} /></div>
              <div>
                <p className="text-sm font-bold text-rose-600">모든 데이터 초기화</p>
                <p className="text-[10px] text-rose-400">되돌릴 수 없으니 주의하세요</p>
              </div>
            </div>
            <ChevronRight className="text-rose-200" size={18} />
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="font-bold text-gray-800 px-1 flex items-center gap-2">
          <ListFilter size={18} className="text-purple-600" />
          카테고리 설정
        </h3>
        <div className="bg-white rounded-3xl border shadow-sm p-5 space-y-8">
          {/* Expense Categories */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">지출 카테고리</span>
            </div>
            
            <div className="flex gap-2">
              <input 
                type="text"
                value={newExpenseCat}
                onChange={(e) => setNewExpenseCat(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addCategory('expense')}
                placeholder="새 지출 항목 입력"
                className="flex-1 bg-gray-50 border-none rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 transition"
              />
              <button 
                onClick={() => addCategory('expense')}
                className="bg-blue-600 text-white p-2.5 rounded-xl hover:bg-blue-700 transition active:scale-90"
              >
                <Plus size={20} />
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {categories.expense.map(cat => (
                <span key={cat} className="bg-gray-100 text-gray-600 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-2 group hover:bg-gray-200 transition-colors">
                  {cat}
                  <button onClick={() => removeCategory('expense', cat)} className="text-gray-300 hover:text-rose-500 transition-colors">
                    <Trash2 size={12}/>
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="h-px bg-gray-100"></div>

          {/* Income Categories */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">수입 카테고리</span>
            </div>

            <div className="flex gap-2">
              <input 
                type="text"
                value={newIncomeCat}
                onChange={(e) => setNewIncomeCat(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addCategory('income')}
                placeholder="새 수입 항목 입력"
                className="flex-1 bg-gray-50 border-none rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500 transition"
              />
              <button 
                onClick={() => addCategory('income')}
                className="bg-emerald-600 text-white p-2.5 rounded-xl hover:bg-emerald-700 transition active:scale-90"
              >
                <Plus size={20} />
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {categories.income.map(cat => (
                <span key={cat} className="bg-gray-100 text-gray-600 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-2 hover:bg-gray-200 transition-colors">
                  {cat}
                  <button onClick={() => removeCategory('income', cat)} className="text-gray-300 hover:text-rose-500 transition-colors">
                    <Trash2 size={12}/>
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-gray-100 p-6 rounded-3xl flex items-start gap-3">
        <Info className="text-gray-400 mt-1 shrink-0" size={18} />
        <p className="text-xs text-gray-500 leading-relaxed">
          <b>절대강자 가계부</b>는 보안을 최우선으로 하며 사용자의 금융 데이터를 서버에 전송하지 않습니다. 모든 데이터는 브라우저의 로컬 스토리지에만 저장됩니다. 주기적으로 백업 파일을 생성하여 안전한 곳에 보관하시길 권장합니다.
        </p>
      </div>

      <div className="text-center py-4 opacity-30">
        <p className="text-[10px] text-gray-500 font-medium">Built with Gemini Flash 2.5 Preview</p>
      </div>
    </div>
  );
};

export default SettingsScreen;
