
import React, { useState, useMemo } from 'react';
import { X, Calculator, Info, TrendingUp, DollarSign, Target, ArrowRight } from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

interface Props {
  onClose: () => void;
}

interface YearlyData {
  year: number;
  totalAsset: number;
  totalPaid: number;
  totalInterest: number;
}

const CompoundCalculatorModal: React.FC<Props> = ({ onClose }) => {
  const [targetAmount, setTargetAmount] = useState('100000000');
  const [initialPrincipal, setInitialPrincipal] = useState('10000000');
  const [monthlyDeposit, setMonthlyDeposit] = useState('1000000');
  const [annualRate, setAnnualRate] = useState('5');
  const [periodYears, setPeriodYears] = useState('10');
  const [result, setResult] = useState<{
    finalAmount: number;
    totalPrincipal: number;
    totalInterest: number;
    yearlyBreakdown: YearlyData[];
    isTargetReached: boolean;
  } | null>(null);

  const calculate = () => {
    const target = parseFloat(targetAmount);
    const principal = parseFloat(initialPrincipal);
    const monthly = parseFloat(monthlyDeposit);
    const annualR = parseFloat(annualRate) / 100;
    const rate = annualR / 12;
    const years = parseFloat(periodYears);
    const totalMonths = years * 12;

    if (isNaN(target) || isNaN(principal) || isNaN(monthly) || isNaN(annualR) || isNaN(years)) return;

    const breakdown: YearlyData[] = [];
    
    // Year 0 (Starting point)
    breakdown.push({
      year: 0,
      totalAsset: principal,
      totalPaid: principal,
      totalInterest: 0
    });

    for (let y = 1; y <= years; y++) {
      const m = y * 12;
      // Compound interest formula: A = P(1+r)^n + PMT * [(1+r)^n - 1] / r
      const asset = principal * Math.pow(1 + rate, m) +
        monthly * ((Math.pow(1 + rate, m) - 1) / rate);
      
      const paid = principal + (monthly * m);
      const interest = asset - paid;

      breakdown.push({
        year: y,
        totalAsset: Math.round(asset),
        totalPaid: Math.round(paid),
        totalInterest: Math.round(interest)
      });
    }

    const final = breakdown[breakdown.length - 1];

    setResult({
      finalAmount: final.totalAsset,
      totalPrincipal: final.totalPaid,
      totalInterest: final.totalInterest,
      yearlyBreakdown: breakdown,
      isTargetReached: final.totalAsset >= target
    });
  };

  const pieData = useMemo(() => {
    if (!result) return [];
    const target = parseFloat(targetAmount);
    const reached = Math.min(result.finalAmount, target);
    const remaining = Math.max(0, target - result.finalAmount);
    return [
      { name: '달성금액', value: reached },
      { name: '부족금액', value: remaining }
    ];
  }, [result, targetAmount]);

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-[70] overflow-y-auto overscroll-contain">
      <div className="min-h-full flex items-start justify-center p-4 sm:p-6">
        <div className="bg-[#fafff4] w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 border-4 border-white my-4 relative">
          {/* Header - Sticky for better control */}
          <div className="sticky top-0 bg-[#fafff4]/90 backdrop-blur-sm z-20 p-6 flex justify-between items-center border-b border-green-100/50">
             <h2 className="text-2xl font-black text-green-700 w-full text-center">절대강자 복리계산기</h2>
             <button 
               onClick={onClose} 
               className="absolute top-6 right-6 p-2 bg-white/80 hover:bg-gray-100 rounded-full transition-colors shadow-sm border border-gray-100"
               aria-label="Close"
             >
              <X size={20} className="text-gray-500" />
            </button>
          </div>

          <div className="p-4 sm:p-6 space-y-6">
            {/* Input Section */}
            <div className="bg-white rounded-3xl p-5 shadow-sm border border-green-50 space-y-4">
              <h3 className="text-lg font-bold text-green-800 flex items-center gap-2">입력 정보</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField label="목표금액 (원)" value={targetAmount} onChange={setTargetAmount} />
                <InputField label="초기원금 (원)" value={initialPrincipal} onChange={setInitialPrincipal} />
                <InputField label="월납입금 (원)" value={monthlyDeposit} onChange={setMonthlyDeposit} />
                <InputField label="연이자율 (%)" value={annualRate} onChange={setAnnualRate} />
                <InputField label="저축기간 (년)" value={periodYears} onChange={setPeriodYears} />
              </div>
              <button
                onClick={calculate}
                className="w-full bg-[#52c41a] hover:bg-[#45a316] text-white py-4 rounded-2xl font-black text-xl flex items-center justify-center gap-2 transition-all active:scale-95 shadow-lg shadow-green-100 mt-2"
              >
                💪 계산하기
              </button>
            </div>

            {result && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                
                {/* Summary Cards */}
                <div className="space-y-3">
                  <h3 className="text-lg font-bold text-green-800 ml-1">계산 결과</h3>
                  <div className="grid grid-cols-1 gap-3">
                    <ResultRow label="최종 금액" value={result.finalAmount} color="text-green-600" />
                    <ResultRow label="총 납입금" value={result.totalPrincipal} color="text-gray-700" />
                    <ResultRow label="총 이자" value={result.totalInterest} color="text-green-500" />
                    <ResultRow 
                      label="목표 대비" 
                      value={result.finalAmount - parseFloat(targetAmount)} 
                      color={result.finalAmount >= parseFloat(targetAmount) ? "text-green-600" : "text-rose-500"}
                      prefix={result.finalAmount >= parseFloat(targetAmount) ? "+" : ""}
                    />
                  </div>
                </div>

                {/* Line Chart */}
                <div className="bg-white rounded-3xl p-5 shadow-sm border border-green-50">
                  <h3 className="text-lg font-bold text-green-800 mb-4">연도별 자산 증가</h3>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={result.yearlyBreakdown}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                        <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#999'}} />
                        <YAxis hide />
                        <Tooltip 
                          formatter={(value: number) => `₩${value.toLocaleString()}`}
                          contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                        />
                        <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', fontWeight: 'bold', paddingTop: '10px' }} />
                        <Line type="monotone" dataKey="totalAsset" name="총 자산" stroke="#52c41a" strokeWidth={3} dot={{ r: 4, fill: '#52c41a' }} activeDot={{ r: 6 }} />
                        <Line type="monotone" dataKey="totalPaid" name="총 납입금" stroke="#9ca3af" strokeWidth={2} dot={{ r: 3 }} />
                        <Line type="monotone" dataKey="totalInterest" name="총 이자" stroke="#faad14" strokeWidth={2} dot={{ r: 3 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Table Breakdown */}
                <div className="bg-white rounded-3xl p-5 shadow-sm border border-green-50 overflow-hidden">
                  <h3 className="text-lg font-bold text-green-800 mb-4">연도별 상세</h3>
                  <div className="overflow-x-auto -mx-5 sm:mx-0">
                    <table className="w-full text-xs text-left min-w-[320px]">
                      <thead>
                        <tr className="bg-green-50 text-green-800">
                          <th className="p-3 font-black">연도</th>
                          <th className="p-3 font-black">총 자산</th>
                          <th className="p-3 font-black">납입금</th>
                          <th className="p-3 font-black text-right">이자</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {result.yearlyBreakdown.map((row) => (
                          <tr key={row.year} className="hover:bg-gray-50 transition-colors">
                            <td className="p-3 font-bold text-gray-500">{row.year}년</td>
                            <td className="p-3 font-black text-green-600">{row.totalAsset.toLocaleString()}</td>
                            <td className="p-3 font-medium text-gray-600">{row.totalPaid.toLocaleString()}</td>
                            <td className="p-3 font-medium text-green-500 text-right">{row.totalInterest.toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Progress Chart */}
                <div className="bg-white rounded-3xl p-5 shadow-sm border border-green-50 flex flex-col items-center">
                  <h3 className="text-lg font-bold text-green-800 mb-2 w-full text-left ml-1">목표 달성 현황</h3>
                  <div className="h-48 w-full relative flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          innerRadius={50}
                          outerRadius={70}
                          paddingAngle={5}
                          dataKey="value"
                          startAngle={90}
                          endAngle={-270}
                        >
                          <Cell fill="#52c41a" />
                          <Cell fill="#f0f0f0" />
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <p className="text-2xl font-black text-green-700">
                        {Math.round((result.finalAmount / parseFloat(targetAmount)) * 100)}%
                      </p>
                      <p className="text-[10px] font-bold text-gray-400">달성률</p>
                    </div>
                  </div>
                  <div className="flex gap-4 text-xs font-bold text-gray-400 mt-2">
                    <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-green-500"></div>달성금액</div>
                    <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-gray-200"></div>부족금액</div>
                  </div>
                  
                  <div className={`mt-6 w-full py-4 px-6 rounded-2xl flex items-center justify-center gap-2 font-black text-lg ${result.isTargetReached ? 'bg-green-100 text-green-700 animate-bounce' : 'bg-orange-50 text-orange-600'}`}>
                    {result.isTargetReached ? '🥳 목표 달성!' : '🚀 조금만 더 힘내세요!'}
                  </div>
                </div>

              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const InputField: React.FC<{ label: string; value: string; onChange: (v: string) => void }> = ({ label, value, onChange }) => (
  <div className="space-y-1">
    <label className="text-[12px] font-bold text-green-800/60 ml-1">{label}</label>
    <input
      type="number"
      inputMode="numeric"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full bg-gray-50 border-2 border-green-50 rounded-xl px-4 py-2.5 font-bold text-gray-700 focus:ring-2 focus:ring-green-400 focus:bg-white outline-none transition"
    />
  </div>
);

const ResultRow: React.FC<{ label: string; value: number; color: string; prefix?: string }> = ({ label, value, color, prefix = "" }) => (
  <div className="bg-white p-4 rounded-2xl border border-green-50 shadow-sm flex justify-between items-center">
    <span className="text-sm font-bold text-gray-500">{label}</span>
    <span className={`text-lg font-black ${color}`}>{prefix}{value.toLocaleString()}원</span>
  </div>
);

export default CompoundCalculatorModal;
