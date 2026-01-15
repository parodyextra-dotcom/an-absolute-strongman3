
import React, { useState, useMemo } from 'react';
import { Transaction } from '../types';
import { Search, Calendar, Trash2, ChevronLeft, ChevronRight, Clock } from 'lucide-react';

interface Props {
  transactions: Transaction[];
  onDelete: (id: string) => void;
}

type PeriodType = 'daily' | 'weekly' | 'monthly' | 'yearly';

const HistoryScreen: React.FC<Props> = ({ transactions, onDelete }) => {
  const [query, setQuery] = useState('');
  const [selectedType, setSelectedType] = useState<'all' | 'income' | 'expense'>('all');
  const [periodType, setPeriodType] = useState<PeriodType>('monthly');
  const [refDate, setRefDate] = useState(new Date());

  // Period Navigation Helpers
  const adjustDate = (amount: number) => {
    const newDate = new Date(refDate);
    if (periodType === 'daily') newDate.setDate(newDate.getDate() + amount);
    else if (periodType === 'weekly') newDate.setDate(newDate.getDate() + amount * 7);
    else if (periodType === 'monthly') newDate.setMonth(newDate.getMonth() + amount);
    else if (periodType === 'yearly') newDate.setFullYear(newDate.getFullYear() + amount);
    setRefDate(newDate);
  };

  const getWeekRange = (date: Date) => {
    const start = new Date(date);
    start.setDate(date.getDate() - date.getDay());
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    return { start, end };
  };

  const periodLabel = useMemo(() => {
    if (periodType === 'daily') return refDate.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' });
    if (periodType === 'monthly') return refDate.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long' });
    if (periodType === 'yearly') return `${refDate.getFullYear()}년`;
    if (periodType === 'weekly') {
      const { start, end } = getWeekRange(refDate);
      return `${start.getMonth() + 1}/${start.getDate()} ~ ${end.getMonth() + 1}/${end.getDate()}`;
    }
    return '';
  }, [refDate, periodType]);

  const filtered = useMemo(() => {
    return transactions.filter(t => {
      const tDate = new Date(t.date);
      
      // Time Filtering
      let inPeriod = false;
      if (periodType === 'daily') {
        inPeriod = tDate.toDateString() === refDate.toDateString();
      } else if (periodType === 'monthly') {
        inPeriod = tDate.getMonth() === refDate.getMonth() && tDate.getFullYear() === refDate.getFullYear();
      } else if (periodType === 'yearly') {
        inPeriod = tDate.getFullYear() === refDate.getFullYear();
      } else if (periodType === 'weekly') {
        const { start, end } = getWeekRange(refDate);
        start.setHours(0, 0, 0, 0);
        end.setHours(23, 59, 59, 999);
        inPeriod = tDate >= start && tDate <= end;
      }

      if (!inPeriod) return false;

      // Search & Type Filtering
      const matchQuery = t.category.toLowerCase().includes(query.toLowerCase()) || 
                         t.memo.toLowerCase().includes(query.toLowerCase());
      const matchType = selectedType === 'all' || t.type === selectedType;
      
      return matchQuery && matchType;
    });
  }, [transactions, query, selectedType, periodType, refDate]);

  const grouped = useMemo(() => {
    const groups: { [key: string]: Transaction[] } = {};
    filtered.forEach(t => {
      if (!groups[t.date]) groups[t.date] = [];
      groups[t.date].push(t);
    });
    return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filtered]);

  const totalInPeriod = useMemo(() => {
    return filtered.reduce((acc, t) => {
      if (t.type === 'income') acc.income += t.amount;
      else acc.expense += t.amount;
      return acc;
    }, { income: 0, expense: 0 });
  }, [filtered]);

  return (
    <div className="p-4 space-y-4">
      {/* Period Type Selector */}
      <div className="flex bg-gray-100 p-1 rounded-2xl">
        {(['daily', 'weekly', 'monthly', 'yearly'] as PeriodType[]).map((type) => (
          <button
            key={type}
            onClick={() => { setPeriodType(type); setRefDate(new Date()); }}
            className={`flex-1 py-1.5 text-xs font-bold rounded-xl transition-all ${
              periodType === type ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400'
            }`}
          >
            {type === 'daily' ? '일' : type === 'weekly' ? '주' : type === 'monthly' ? '월' : '년'}
          </button>
        ))}
      </div>

      {/* Period Navigator */}
      <div className="flex items-center justify-between bg-white border border-gray-100 rounded-3xl px-4 py-3 shadow-sm">
        <button onClick={() => adjustDate(-1)} className="p-2 hover:bg-gray-50 rounded-full text-gray-400">
          <ChevronLeft size={20} />
        </button>
        <div className="flex flex-col items-center">
          <span className="text-sm font-black text-gray-800">{periodLabel}</span>
          <div className="flex gap-3 text-[10px] font-bold mt-0.5">
            <span className="text-emerald-500">수입 ₩{totalInPeriod.income.toLocaleString()}</span>
            <span className="text-rose-500">지출 ₩{totalInPeriod.expense.toLocaleString()}</span>
          </div>
        </div>
        <button onClick={() => adjustDate(1)} className="p-2 hover:bg-gray-50 rounded-full text-gray-400">
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Search & Filter */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="카테고리 또는 메모 검색..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-white border border-gray-100 rounded-2xl py-3 pl-10 pr-4 outline-none focus:ring-2 focus:ring-blue-500 transition shadow-sm text-sm"
          />
        </div>
        
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {['all', 'income', 'expense'].map(type => (
            <button
              key={type}
              onClick={() => setSelectedType(type as any)}
              className={`px-5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                selectedType === type ? 'bg-blue-600 text-white shadow-lg' : 'bg-white text-gray-500 border border-gray-100 hover:bg-gray-50'
              }`}
            >
              {type === 'all' ? '전체' : type === 'income' ? '수입' : '지출'}
            </button>
          ))}
        </div>
      </div>

      {/* History List */}
      <div className="space-y-6">
        {grouped.length === 0 ? (
          <div className="py-20 text-center space-y-4">
            <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto text-gray-300">
              <Clock size={40} />
            </div>
            <div className="space-y-1">
              <p className="text-gray-400 font-bold">내역이 없습니다.</p>
              <p className="text-xs text-gray-300">다른 기간을 선택하거나 검색어를 확인해주세요.</p>
            </div>
          </div>
        ) : (
          grouped.map(([date, txs]) => (
            <div key={date} className="space-y-3">
              <div className="flex items-center gap-2 px-1">
                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{date}</span>
                <div className="h-px bg-gray-100 flex-1"></div>
              </div>
              
              <div className="bg-white rounded-3xl border border-gray-50 shadow-sm divide-y divide-gray-50">
                {txs.map(tx => (
                  <div key={tx.id} className="p-4 active:bg-gray-50 transition-colors first:rounded-t-3xl last:rounded-b-3xl">
                    <div className="flex justify-between items-start">
                      <div className="flex gap-3">
                         <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-lg ${tx.type === 'income' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                          {tx.category.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-800">{tx.category}</p>
                          {tx.memo && <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{tx.memo}</p>}
                          <div className="flex items-center gap-2 mt-2">
                            <span className="text-[10px] bg-gray-100 text-gray-400 px-2 py-0.5 rounded-md font-bold uppercase">{tx.paymentMethod === 'card' ? 'CARD' : 'CASH'}</span>
                            {tx.isNecessary && <span className="text-[10px] bg-blue-50 text-blue-500 px-2 py-0.5 rounded-md font-bold">필수</span>}
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end">
                        <p className={`text-sm font-black ${tx.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {tx.type === 'income' ? '+' : '-'} ₩{tx.amount.toLocaleString()}
                        </p>
                        <button 
                          onClick={() => onDelete(tx.id)}
                          className="mt-2 text-gray-200 hover:text-rose-400 transition-colors p-1"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default HistoryScreen;
