
import React, { useMemo, useState } from 'react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend,
  CartesianGrid
} from 'recharts';
import { Transaction } from '../types';
import { Calendar, TrendingUp, BarChart3 } from 'lucide-react';

interface Props {
  transactions: Transaction[];
}

type StatPeriod = 'daily' | 'weekly' | 'monthly' | 'yearly';

const StatsScreen: React.FC<Props> = ({ transactions }) => {
  const [period, setPeriod] = useState<StatPeriod>('monthly');
  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  // Category Breakdown (remains for context)
  const categoryData = useMemo(() => {
    const expenseTxs = transactions.filter(t => t.type === 'expense');
    const categories: { [key: string]: number } = {};
    expenseTxs.forEach(t => {
      categories[t.category] = (categories[t.category] || 0) + t.amount;
    });
    return Object.entries(categories)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  }, [transactions]);

  // Dynamic Trend Data based on period
  const trendData = useMemo(() => {
    const data: { [key: string]: { income: number; expense: number } } = {};
    const now = new Date();

    transactions.forEach(t => {
      const d = new Date(t.date);
      let key = '';

      if (period === 'daily') {
        // Only last 7 days
        const diff = Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
        if (diff >= 0 && diff < 7) {
          key = t.date.substring(5); // MM-DD
        } else return;
      } 
      else if (period === 'weekly') {
        // Group by week of year
        const onejan = new Date(d.getFullYear(), 0, 1);
        const week = Math.ceil((((d.getTime() - onejan.getTime()) / 86400000) + onejan.getDay() + 1) / 7);
        key = `${d.getFullYear()}년 ${week}주`;
        // Limit to last 5 weeks
        const currentOneJan = new Date(now.getFullYear(), 0, 1);
        const currentWeek = Math.ceil((((now.getTime() - currentOneJan.getTime()) / 86400000) + currentOneJan.getDay() + 1) / 7);
        if (d.getFullYear() === now.getFullYear() && currentWeek - week > 4) return;
        if (d.getFullYear() < now.getFullYear()) return; // Simple limit
      } 
      else if (period === 'monthly') {
        key = t.date.substring(0, 7); // YYYY-MM
      } 
      else if (period === 'yearly') {
        key = `${d.getFullYear()}년`;
      }

      if (!data[key]) data[key] = { income: 0, expense: 0 };
      if (t.type === 'income') data[key].income += t.amount;
      else data[key].expense += t.amount;
    });

    return Object.entries(data)
      .map(([name, vals]) => ({ name, ...vals }))
      .sort((a, b) => a.name.localeCompare(b.name))
      .slice(-6); // Always show last 6 segments
  }, [transactions, period]);

  return (
    <div className="p-4 space-y-6 pb-12">
      {/* Period Selector */}
      <div className="flex bg-gray-100 p-1 rounded-2xl">
        {(['daily', 'weekly', 'monthly', 'yearly'] as StatPeriod[]).map((p) => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
              period === p ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400'
            }`}
          >
            {p === 'daily' ? '일별' : p === 'weekly' ? '주별' : p === 'monthly' ? '월별' : '연별'}
          </button>
        ))}
      </div>

      {/* Horizontal Trend Chart */}
      <div className="bg-white p-6 rounded-3xl border shadow-sm space-y-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-bold text-gray-800 flex items-center gap-2">
            <TrendingUp size={18} className="text-blue-500" />
            {period === 'daily' ? '일간' : period === 'weekly' ? '주간' : period === 'monthly' ? '월간' : '연간'} 수지 현황
          </h3>
        </div>
        
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart 
              data={trendData} 
              layout="vertical" 
              margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f0f0f0" />
              <XAxis type="number" hide />
              <YAxis 
                dataKey="name" 
                type="category" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 11, fontWeight: 'bold', fill: '#6b7280' }}
                width={70}
              />
              <Tooltip 
                cursor={{ fill: '#f9fafb' }}
                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                formatter={(value: number) => `₩${value.toLocaleString()}`}
              />
              <Legend verticalAlign="top" align="right" iconType="circle" wrapperStyle={{ paddingBottom: '20px', fontSize: '12px', fontWeight: 'bold' }} />
              <Bar 
                dataKey="income" 
                fill="#10b981" 
                name="수입" 
                radius={[0, 10, 10, 0]} 
                barSize={12}
              />
              <Bar 
                dataKey="expense" 
                fill="#ef4444" 
                name="지출" 
                radius={[0, 10, 10, 0]} 
                barSize={12}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="bg-white p-6 rounded-3xl border shadow-sm">
        <h3 className="font-bold text-gray-800 mb-6 flex items-center gap-2">
          <BarChart3 size={18} className="text-purple-500" />
          지출 카테고리 비중
        </h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={categoryData}
                innerRadius={60}
                outerRadius={85}
                paddingAngle={8}
                dataKey="value"
                stroke="none"
              >
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value: number) => `₩${value.toLocaleString()}`}
                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="grid grid-cols-2 gap-3 mt-6">
          {categoryData.map((item, idx) => (
            <div key={item.name} className="flex items-center justify-between bg-gray-50 p-3 rounded-2xl">
              <div className="flex items-center gap-2 overflow-hidden">
                <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></div>
                <span className="text-xs text-gray-600 font-bold truncate">{item.name}</span>
              </div>
              <span className="text-[10px] font-black text-gray-400">
                {Math.round((item.value / categoryData.reduce((s, c) => s + c.value, 0)) * 100)}%
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="p-4 text-center opacity-40">
        <p className="text-[10px] text-gray-500 font-medium">데이터는 기기에 안전하게 보관됩니다.</p>
      </div>
    </div>
  );
};

export default StatsScreen;
