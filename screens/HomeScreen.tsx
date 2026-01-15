
import React, { useMemo } from 'react';
import { Transaction } from '../types';
import { TrendingUp, TrendingDown, Wallet, Sparkles } from 'lucide-react';

interface Props {
  transactions: Transaction[];
  aiAdvice: string | null;
  isAiLoading: boolean;
}

const HomeScreen: React.FC<Props> = ({ transactions, aiAdvice, isAiLoading }) => {
  const stats = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const monthTxs = transactions.filter(t => {
      const d = new Date(t.date);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    });

    const income = monthTxs.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const expense = monthTxs.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    const necessary = monthTxs.filter(t => t.type === 'expense' && t.isNecessary).reduce((sum, t) => sum + t.amount, 0);
    
    return { income, expense, balance: income - expense, necessary };
  }, [transactions]);

  const recentTxs = useMemo(() => transactions.slice(0, 5), [transactions]);

  return (
    <div className="p-4 space-y-6">
      {/* Balance Card */}
      <div className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white p-6 rounded-3xl shadow-xl space-y-4">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-blue-100 text-sm font-medium">이번 달 잔액</p>
            <h2 className="text-3xl font-bold">₩{stats.balance.toLocaleString()}</h2>
          </div>
          <div className="bg-white/20 p-2 rounded-2xl backdrop-blur-sm">
            <Wallet className="text-white" size={24} />
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-4 pt-2">
          <div className="bg-white/10 p-3 rounded-2xl flex items-center gap-3">
            <div className="bg-emerald-500/20 p-1.5 rounded-lg">
              <TrendingUp className="text-emerald-300" size={18} />
            </div>
            <div>
              <p className="text-[10px] text-blue-100">수입</p>
              <p className="font-bold text-sm">₩{stats.income.toLocaleString()}</p>
            </div>
          </div>
          <div className="bg-white/10 p-3 rounded-2xl flex items-center gap-3">
            <div className="bg-rose-500/20 p-1.5 rounded-lg">
              <TrendingDown className="text-rose-300" size={18} />
            </div>
            <div>
              <p className="text-[10px] text-blue-100">지출</p>
              <p className="font-bold text-sm">₩{stats.expense.toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>

      {/* AI Advice Section */}
      {(aiAdvice || isAiLoading) && (
        <div className="bg-purple-50 border border-purple-100 rounded-3xl p-5 space-y-3 shadow-sm relative overflow-hidden group">
          <div className="flex items-center gap-2 text-purple-700 font-bold">
            <Sparkles size={18} />
            <h3>Smart AI 조언</h3>
          </div>
          {isAiLoading ? (
            <div className="space-y-2">
              <div className="h-4 bg-purple-200 rounded animate-pulse w-full"></div>
              <div className="h-4 bg-purple-200 rounded animate-pulse w-3/4"></div>
            </div>
          ) : (
            <p className="text-purple-800 text-sm leading-relaxed whitespace-pre-line">
              {aiAdvice}
            </p>
          )}
          <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:scale-110 transition-transform">
            <BrainCircuit size={80} />
          </div>
        </div>
      )}

      {/* Budget Distribution */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded-3xl border shadow-sm">
          <p className="text-xs text-gray-500 font-bold mb-1">필요 지출</p>
          <p className="text-lg font-bold text-blue-600">₩{stats.necessary.toLocaleString()}</p>
          <div className="w-full bg-gray-100 h-1.5 rounded-full mt-2">
            <div 
              className="bg-blue-500 h-full rounded-full transition-all" 
              style={{ width: `${Math.min(100, (stats.necessary / (stats.expense || 1)) * 100)}%` }}
            ></div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-3xl border shadow-sm">
          <p className="text-xs text-gray-500 font-bold mb-1">여유 지출</p>
          <p className="text-lg font-bold text-emerald-600">₩{(stats.expense - stats.necessary).toLocaleString()}</p>
          <div className="w-full bg-gray-100 h-1.5 rounded-full mt-2">
            <div 
              className="bg-emerald-500 h-full rounded-full transition-all" 
              style={{ width: `${Math.min(100, ((stats.expense - stats.necessary) / (stats.expense || 1)) * 100)}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="space-y-3">
        <div className="flex justify-between items-center px-1">
          <h3 className="font-bold text-gray-800">최근 내역</h3>
          <button className="text-xs text-blue-600 font-medium">더보기</button>
        </div>
        <div className="bg-white rounded-3xl border shadow-sm divide-y">
          {recentTxs.length === 0 ? (
            <div className="p-8 text-center text-gray-400 text-sm italic">기록된 내역이 없습니다.</div>
          ) : (
            recentTxs.map(tx => (
              <div key={tx.id} className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors first:rounded-t-3xl last:rounded-b-3xl">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold ${tx.type === 'income' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                    {tx.category.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-800">{tx.category}</p>
                    <p className="text-[10px] text-gray-400 uppercase tracking-wider">{new Date(tx.date).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-bold ${tx.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {tx.type === 'income' ? '+' : '-'}₩{tx.amount.toLocaleString()}
                  </p>
                  <p className="text-[10px] text-gray-400">{tx.paymentMethod === 'card' ? '카드' : '현금'}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

// Internal Import helper
import { BrainCircuit } from 'lucide-react';

export default HomeScreen;
