
import React, { useState, useMemo } from 'react';
import { InvestmentItem, InvestmentCategory } from '../types';
import { 
  TrendingUp, 
  Coins, 
  Landmark, 
  Home, 
  Trash2, 
  ArrowUpRight, 
  PieChart as PieChartIcon,
  Globe,
  CircleDollarSign,
  ArrowRightLeft,
  ChevronRight,
  Sparkles,
  CheckCircle,
  ShoppingCart,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Edit3,
  Scale
} from 'lucide-react';

interface Props {
  investments: InvestmentItem[];
  onUpdateInvestments: (items: InvestmentItem[]) => void;
}

const CATEGORIES: { id: InvestmentCategory; label: string; icon: React.ReactNode }[] = [
  { id: 'exchange', label: '환전', icon: <Globe size={16} /> },
  { id: 'gold', label: '금투자', icon: <Coins size={16} /> },
  { id: 'stock', label: '주식배당', icon: <TrendingUp size={16} /> },
  { id: 'bond', label: '채권', icon: <Landmark size={16} /> },
  { id: 'realestate', label: '부동산', icon: <Home size={16} /> },
  { id: 'other', label: '기타', icon: <CircleDollarSign size={16} /> },
];

const CURRENCY_INFO: Record<string, { flag: string; name: string; unit: string; defaultBuy: number; defaultSell: number; defaultRate: number }> = {
  'USD': { flag: '🇺🇸', name: '미국 달러', unit: 'USD', defaultBuy: 1445, defaultSell: 1520, defaultRate: 1445.50 },
  'JPY': { flag: '🇯🇵', name: '일본 엔', unit: 'JPY', defaultBuy: 900, defaultSell: 980, defaultRate: 905.20 }
};

const GOLD_DEFAULT_RATE = 485000; // 한돈(3.75g)당 기본 시세

const InvestmentScreen: React.FC<Props> = ({ investments, onUpdateInvestments }) => {
  const [activeCat, setActiveCat] = useState<InvestmentCategory>('exchange');
  const [exchangeSubTab, setExchangeSubTab] = useState<'USD' | 'JPY'>('USD');
  const [showAddForm, setShowAddForm] = useState(false);
  const [expandedPhase, setExpandedPhase] = useState<string | null>(null);

  // Market Rate State (Editable)
  const [marketRateUSD, setMarketRateUSD] = useState(CURRENCY_INFO['USD'].defaultRate);
  const [marketRateJPY, setMarketRateJPY] = useState(CURRENCY_INFO['JPY'].defaultRate);
  const [marketRateGold, setMarketRateGold] = useState(GOLD_DEFAULT_RATE);

  const currentMarketRate = exchangeSubTab === 'USD' ? marketRateUSD : marketRateJPY;

  // General Form State
  const [newName, setNewName] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [newMemo, setNewMemo] = useState('');

  // Filtering for current view
  const filteredItems = useMemo(() => 
    investments.filter(item => item.category === activeCat), 
  [investments, activeCat]);

  // Exchange/Gold Specific Items
  const currentCategoryItems = useMemo(() => {
    if (activeCat === 'exchange') {
      return filteredItems.filter(i => i.name === exchangeSubTab);
    }
    return filteredItems;
  }, [filteredItems, activeCat, exchangeSubTab]);

  const stats = useMemo(() => {
    const isJPY = exchangeSubTab === 'JPY';
    const isGold = activeCat === 'gold';
    
    // Target items based on category and subtab
    const targetItems = activeCat === 'exchange' 
      ? filteredItems.filter(i => i.name === exchangeSubTab)
      : filteredItems;

    const active = targetItems.filter(i => i.status === 'completed' || !i.status);
    const sold = targetItems.filter(i => i.status === 'sold');

    const totalInvested = active.reduce((sum, i) => sum + i.amount, 0);
    
    // Evaluation Logic
    let unrealizedProfit = 0;
    let totalForeignOrWeight = 0;

    if (activeCat === 'exchange') {
      totalForeignOrWeight = active.reduce((sum, i) => {
        const buyRate = i.buyRate || 1;
        return sum + (isJPY ? (i.amount / buyRate) * 100 : i.amount / buyRate);
      }, 0);

      unrealizedProfit = active.reduce((sum, i) => {
        const buyRate = i.buyRate || 1;
        const amountInForeign = isJPY ? (i.amount / buyRate) * 100 : i.amount / buyRate;
        const currentVal = isJPY ? (amountInForeign * marketRateJPY) / 100 : amountInForeign * marketRateUSD;
        return sum + (currentVal - i.amount);
      }, 0);
    } else if (isGold) {
      totalForeignOrWeight = active.reduce((sum, i) => {
        const buyRate = i.buyRate || GOLD_DEFAULT_RATE;
        return sum + (i.amount / buyRate);
      }, 0);

      unrealizedProfit = active.reduce((sum, i) => {
        const buyRate = i.buyRate || GOLD_DEFAULT_RATE;
        const weight = i.amount / buyRate;
        const currentVal = weight * marketRateGold;
        return sum + (currentVal - i.amount);
      }, 0);
    }

    const avgBuyRate = totalForeignOrWeight > 0 ? (totalInvested / (isJPY && activeCat === 'exchange' ? totalForeignOrWeight / 100 : totalForeignOrWeight)) : 0;
    
    const realizedProfit = sold.reduce((sum, i) => {
      const buyRate = i.buyRate || (isGold ? GOLD_DEFAULT_RATE : 1);
      const sellRate = i.sellRate || buyRate;
      
      const weightOrForeign = (isJPY && activeCat === 'exchange') 
        ? (i.amount / buyRate) * 100 
        : i.amount / buyRate;
      
      const sellVal = (isJPY && activeCat === 'exchange') 
        ? (weightOrForeign * sellRate) / 100 
        : weightOrForeign * sellRate;
        
      return sum + (sellVal - i.amount);
    }, 0);

    return { totalInvested, totalForeignOrWeight, avgBuyRate, unrealizedProfit, realizedProfit };
  }, [filteredItems, activeCat, exchangeSubTab, marketRateUSD, marketRateJPY, marketRateGold]);

  // Handlers
  const handleAddPhase = () => {
    if (activeCat === 'exchange') {
      const info = CURRENCY_INFO[exchangeSubTab];
      const newItem: InvestmentItem = {
        id: Math.random().toString(36).substr(2, 9),
        category: 'exchange',
        name: exchangeSubTab,
        amount: 1000000,
        buyRate: currentMarketRate,
        sellRate: info.defaultSell,
        status: 'pending',
        date: new Date().toISOString().split('T')[0],
        memo: ''
      };
      onUpdateInvestments([...investments, newItem]);
      setExpandedPhase(newItem.id);
    } else if (activeCat === 'gold') {
      const newItem: InvestmentItem = {
        id: Math.random().toString(36).substr(2, 9),
        category: 'gold',
        name: '골드바/한돈',
        amount: marketRateGold, // 기본 1돈 가격
        buyRate: marketRateGold,
        sellRate: marketRateGold * 1.05,
        status: 'pending',
        date: new Date().toISOString().split('T')[0],
        memo: ''
      };
      onUpdateInvestments([...investments, newItem]);
      setExpandedPhase(newItem.id);
    }
  };

  const handleAddGeneralItem = () => {
    if (!newName || !newAmount) return;
    const newItem: InvestmentItem = {
      id: Math.random().toString(36).substr(2, 9),
      category: activeCat,
      name: newName,
      amount: parseInt(newAmount),
      date: new Date().toISOString().split('T')[0],
      memo: newMemo
    };
    onUpdateInvestments([...investments, newItem]);
    setNewName(''); setNewAmount(''); setNewMemo('');
    setShowAddForm(false);
  };

  const updateItem = (id: string, updates: Partial<InvestmentItem>) => {
    onUpdateInvestments(investments.map(i => i.id === id ? { ...i, ...updates } : i));
  };

  const removeItem = (id: string) => {
    if (confirm('이 항목을 삭제할까요?')) {
      onUpdateInvestments(investments.filter(i => i.id !== id));
    }
  };

  const sortedItems = useMemo(() => {
    return [...currentCategoryItems].sort((a, b) => {
      if (a.status === 'sold' && b.status !== 'sold') return 1;
      if (a.status !== 'sold' && b.status === 'sold') return -1;
      return b.date.localeCompare(a.date);
    });
  }, [currentCategoryItems]);

  return (
    <div className="p-4 space-y-6 pb-24">
      {/* Category Navigation */}
      <div className="flex overflow-x-auto gap-2 pb-2 scrollbar-hide -mx-1 px-1">
        {CATEGORIES.map(cat => (
          <button
            key={cat.id}
            onClick={() => setActiveCat(cat.id)}
            className={`flex items-center gap-2 px-5 py-3 rounded-2xl whitespace-nowrap font-bold text-xs transition-all ${
              activeCat === cat.id 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-100' 
                : 'bg-white text-gray-400 border border-gray-100'
            }`}
          >
            {cat.icon}
            {cat.label}
          </button>
        ))}
      </div>

      {(activeCat === 'exchange' || activeCat === 'gold') ? (
        <div className="space-y-6 animate-in fade-in duration-500">
          {activeCat === 'exchange' && (
            <div className="flex bg-gray-100 p-1 rounded-2xl">
              {(['USD', 'JPY'] as const).map((cur) => (
                <button
                  key={cur}
                  onClick={() => setExchangeSubTab(cur)}
                  className={`flex-1 py-2.5 text-sm font-black rounded-xl transition-all ${
                    exchangeSubTab === cur ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400'
                  }`}
                >
                  {CURRENCY_INFO[cur].flag} {cur} 투자
                </button>
              ))}
            </div>
          )}

          {/* 실시간 시세 (환율/금값) */}
          <div className={`bg-white rounded-[2.5rem] p-7 shadow-xl border-4 ${activeCat === 'gold' ? 'border-amber-50' : 'border-blue-50'} space-y-3 relative overflow-hidden group`}>
            <div className={`absolute -right-6 -top-6 ${activeCat === 'gold' ? 'bg-amber-50' : 'bg-blue-50'} w-24 h-24 rounded-full blur-2xl group-hover:scale-150 transition-transform`}></div>
            <div className="flex justify-between items-center relative z-10">
              <div className="flex items-center gap-2">
                <span className={`${activeCat === 'gold' ? 'bg-amber-500' : 'bg-blue-600'} text-white p-1.5 rounded-lg`}>
                  {activeCat === 'gold' ? <Coins size={16} /> : <TrendingUp size={16} />}
                </span>
                <p className={`text-[11px] font-black ${activeCat === 'gold' ? 'text-amber-600' : 'text-blue-600'} uppercase tracking-widest`}>
                  {activeCat === 'gold' ? '실시간 금 시세 (한돈)' : '현재 실시간 환율'}
                </p>
              </div>
              <span className="text-[10px] font-bold text-gray-400 bg-gray-50 px-3 py-1 rounded-full border border-gray-100">
                수정 시 수익률 즉시 반영
              </span>
            </div>
            
            <div className="flex items-end gap-3 relative z-10">
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <span className="text-5xl font-black">{activeCat === 'gold' ? '💰' : CURRENCY_INFO[exchangeSubTab].flag}</span>
                  <input 
                    type="number" 
                    value={activeCat === 'gold' ? marketRateGold : currentMarketRate}
                    step={activeCat === 'gold' ? "100" : "0.1"}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value) || 0;
                      if (activeCat === 'gold') setMarketRateGold(val);
                      else if (exchangeSubTab === 'USD') setMarketRateUSD(val);
                      else setMarketRateJPY(val);
                    }}
                    className={`w-full text-5xl font-black ${activeCat === 'gold' ? 'text-amber-600' : 'text-blue-600'} bg-transparent outline-none focus:ring-0 p-0 m-0 border-none tabular-nums`}
                  />
                </div>
              </div>
              <span className="text-2xl font-black text-gray-300 pb-2">원</span>
            </div>
            
            <p className="text-[11px] font-bold text-gray-400 flex items-center gap-1.5 pt-1">
              <AlertCircle size={12} className={activeCat === 'gold' ? 'text-amber-300' : 'text-blue-300'} />
              {activeCat === 'gold' ? '순금 24K 3.75g 기준' : (exchangeSubTab === 'JPY' ? '100엔당 기준 가격' : '1달러당 기준 가격')}
            </p>
          </div>

          {/* Portfolio Summary Card */}
          <div className="bg-white rounded-[2.5rem] p-6 shadow-sm border border-gray-100 space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-blue-50/50 p-4 rounded-3xl group">
                <p className="text-[10px] font-bold text-blue-400 uppercase tracking-wider mb-1">실제 투자금</p>
                <p className="text-xl font-black text-blue-600">₩{stats.totalInvested.toLocaleString()}</p>
              </div>
              <div className={`${activeCat === 'gold' ? 'bg-amber-50/50' : 'bg-emerald-50/50'} p-4 rounded-3xl`}>
                <p className={`text-[10px] font-bold ${activeCat === 'gold' ? 'text-amber-400' : 'text-emerald-400'} uppercase tracking-wider mb-1`}>보유 {activeCat === 'gold' ? '금(돈)' : exchangeSubTab}</p>
                <p className={`text-xl font-black ${activeCat === 'gold' ? 'text-amber-600' : 'text-emerald-600'}`}>
                  {activeCat === 'gold' 
                    ? `${stats.totalForeignOrWeight.toLocaleString(undefined, { maximumFractionDigits: 3 })}돈` 
                    : `${exchangeSubTab === 'USD' ? '$' : '¥'}${stats.totalForeignOrWeight.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                  }
                </p>
              </div>
              <div className="bg-purple-50/50 p-4 rounded-3xl">
                <p className="text-[10px] font-bold text-purple-400 uppercase tracking-wider mb-1">평균 매수가</p>
                <p className="text-xl font-black text-purple-600">
                  {stats.avgBuyRate > 0 ? `₩${stats.avgBuyRate.toLocaleString(undefined, { maximumFractionDigits: 1 })}` : '-'}
                </p>
              </div>
              <div className="bg-orange-50/50 p-4 rounded-3xl">
                <p className="text-[10px] font-bold text-orange-400 uppercase tracking-wider mb-1">평가 손익</p>
                <p className={`text-xl font-black ${stats.unrealizedProfit >= 0 ? 'text-rose-500' : 'text-blue-500'}`}>
                  ₩{Math.round(stats.unrealizedProfit).toLocaleString()}
                </p>
              </div>
            </div>

            {stats.realizedProfit !== 0 && (
              <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-5 rounded-[2rem] text-white shadow-lg shadow-emerald-100">
                <p className="text-[10px] font-bold opacity-80 uppercase tracking-widest mb-1">실현 손익 (매도 완료)</p>
                <div className="flex justify-between items-end">
                  <h4 className="text-2xl font-black">
                    ₩{Math.round(stats.realizedProfit).toLocaleString()}
                  </h4>
                  <span className="text-[10px] font-bold bg-white/20 px-3 py-1 rounded-full backdrop-blur-sm">
                    {currentCategoryItems.filter(i => i.status === 'sold').length}건 완료
                  </span>
                </div>
              </div>
            )}
          </div>

          <button
            onClick={handleAddPhase}
            className={`w-full ${activeCat === 'gold' ? 'bg-amber-500' : 'bg-blue-600'} text-white py-5 rounded-[2rem] font-black text-lg flex items-center justify-center gap-2 hover:opacity-90 transition-all active:scale-95 shadow-xl ${activeCat === 'gold' ? 'shadow-amber-100' : 'shadow-blue-100'}`}
          >
            {activeCat === 'gold' ? '새 금 매입 추가' : '새 매수 차수 추가'}
          </button>

          {/* Phase List */}
          <div className="space-y-4">
            {sortedItems.length === 0 ? (
              <div className="bg-white rounded-[2.5rem] p-10 text-center border-2 border-dashed border-gray-100">
                <ArrowRightLeft size={48} className="mx-auto mb-4 text-gray-200" />
                <p className="text-gray-400 font-bold">내역이 없습니다.<br/>새로운 항목을 추가해보세요!</p>
              </div>
            ) : (
              sortedItems.map((phase, idx) => {
                const isExpanded = expandedPhase === phase.id;
                const isJPY = exchangeSubTab === 'JPY' && activeCat === 'exchange';
                const isGold = activeCat === 'gold';
                const marketRate = isGold ? marketRateGold : (isJPY ? marketRateJPY : marketRateUSD);
                
                const buyRate = phase.buyRate || (isGold ? GOLD_DEFAULT_RATE : 1);
                const weightOrForeign = isJPY ? (phase.amount / buyRate) * 100 : phase.amount / buyRate;
                
                const currentVal = isJPY ? (weightOrForeign * marketRate) / 100 : weightOrForeign * marketRate;
                const profit = phase.status === 'completed' || !phase.status ? (currentVal - phase.amount) : 0;
                const profitRate = (profit / phase.amount) * 100;

                return (
                  <div 
                    key={phase.id}
                    className={`bg-white rounded-[2rem] shadow-sm overflow-hidden border transition-all ${
                      phase.status === 'sold' ? 'opacity-60 bg-gray-50' : 
                      (phase.status === 'completed' || !phase.status) ? (isGold ? 'border-amber-200 ring-4 ring-amber-50' : 'border-emerald-200 ring-4 ring-emerald-50') : 'border-gray-100'
                    }`}
                  >
                    <div 
                      className="p-5 cursor-pointer flex items-center justify-between"
                      onClick={() => setExpandedPhase(isExpanded ? null : phase.id)}
                    >
                      <div className="flex items-center gap-4">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (phase.status === 'sold') return;
                            updateItem(phase.id, { status: phase.status === 'completed' ? 'pending' : 'completed' });
                          }}
                          className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${
                            phase.status === 'sold' ? 'bg-gray-300 text-gray-500' :
                            (phase.status === 'completed' || !phase.status) ? (isGold ? 'bg-amber-500' : 'bg-emerald-500') + ' text-white shadow-lg' : 'bg-gray-100 text-gray-300'
                          }`}
                        >
                          <CheckCircle size={24} />
                        </button>
                        <div>
                          <p className="font-black text-gray-800">
                            {sortedItems.length - idx}차 {phase.status === 'sold' ? '매도완료' : '매입'}
                          </p>
                          <p className="text-xs font-bold text-gray-400">₩{phase.amount.toLocaleString()}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          {(phase.status === 'completed' || !phase.status) ? (
                            <>
                              <p className="text-[10px] font-bold text-gray-400">평가손익</p>
                              <p className={`text-sm font-black ${profitRate >= 0 ? 'text-rose-500' : 'text-blue-500'}`}>
                                {profitRate.toFixed(2)}%
                              </p>
                            </>
                          ) : phase.status === 'pending' ? (
                            <>
                              <p className="text-[10px] font-bold text-gray-400">예상 수량</p>
                              <p className={`text-sm font-black ${isGold ? 'text-amber-600' : 'text-blue-600'}`}>
                                {isGold ? `${weightOrForeign.toFixed(3)}돈` : (exchangeSubTab === 'USD' ? '$' : '¥') + weightOrForeign.toFixed(2)}
                              </p>
                            </>
                          ) : (
                            <span className="text-[10px] font-black bg-gray-200 text-gray-500 px-2 py-1 rounded-lg">SOLD</span>
                          )}
                        </div>
                        {isExpanded ? <ChevronUp size={20} className="text-gray-300"/> : <ChevronDown size={20} className="text-gray-300"/>}
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="px-6 pb-6 space-y-4 border-t border-gray-50 pt-5 animate-in slide-in-from-top-2">
                        {isGold && (
                          <div className="bg-amber-50/50 p-4 rounded-2xl border border-amber-100 flex items-center gap-3">
                            <Scale size={20} className="text-amber-500" />
                            <div className="flex-1">
                              <label className="text-[10px] font-black text-amber-600 uppercase">돈수 입력 (3.75g 단위)</label>
                              <div className="flex items-center gap-2">
                                <input
                                  type="number"
                                  step="0.001"
                                  value={weightOrForeign.toFixed(3)}
                                  onChange={(e) => {
                                    const w = parseFloat(e.target.value) || 0;
                                    const bRate = phase.buyRate || GOLD_DEFAULT_RATE;
                                    updateItem(phase.id, { amount: Math.round(w * bRate) });
                                  }}
                                  disabled={phase.status === 'sold'}
                                  className="w-full bg-transparent border-none p-0 font-black text-xl text-amber-700 focus:ring-0 outline-none"
                                />
                                <span className="font-bold text-amber-400">돈</span>
                              </div>
                            </div>
                          </div>
                        )}

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="text-[10px] font-black text-gray-400 ml-1 uppercase">매입 금액 (원)</label>
                            <input
                              type="number"
                              value={phase.amount}
                              onChange={(e) => updateItem(phase.id, { amount: parseFloat(e.target.value) || 0 })}
                              disabled={phase.status === 'sold'}
                              className="w-full bg-gray-50 border-none rounded-2xl px-4 py-3 font-bold text-sm focus:ring-2 focus:ring-blue-500 outline-none disabled:opacity-50"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-black text-gray-400 ml-1 uppercase">{isGold ? '매입 시세' : '매수 환율'}</label>
                            <input
                              type="number"
                              value={phase.buyRate}
                              step="0.1"
                              onChange={(e) => updateItem(phase.id, { buyRate: parseFloat(e.target.value) || 0 })}
                              disabled={phase.status === 'sold'}
                              className="w-full bg-gray-50 border-none rounded-2xl px-4 py-3 font-bold text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="text-[10px] font-black text-gray-400 ml-1 uppercase">{isGold ? '목표 매도 시세' : '목표 매도 환율'}</label>
                            <input
                              type="number"
                              value={phase.sellRate}
                              step="0.1"
                              onChange={(e) => updateItem(phase.id, { sellRate: parseFloat(e.target.value) || 0 })}
                              disabled={phase.status === 'sold'}
                              className="w-full bg-gray-50 border-none rounded-2xl px-4 py-3 font-bold text-sm focus:ring-2 focus:ring-purple-500 outline-none"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-black text-gray-400 ml-1 uppercase">날짜</label>
                            <input
                              type="date"
                              value={phase.date}
                              onChange={(e) => updateItem(phase.id, { date: e.target.value })}
                              disabled={phase.status === 'sold'}
                              className="w-full bg-gray-50 border-none rounded-2xl px-4 py-3 font-bold text-sm outline-none"
                            />
                          </div>
                        </div>

                        {(phase.status === 'completed' || !phase.status) && (
                          <div className={`rounded-2xl p-4 border space-y-1 ${isGold ? 'bg-amber-50 border-amber-100' : 'bg-blue-50 border-blue-100'}`}>
                            <p className={`text-[11px] font-bold ${isGold ? 'text-amber-800' : 'text-blue-800'}`}>
                              {isGold ? `⚖️ 보유: ${weightOrForeign.toFixed(3)}돈` : `💵 보유: ${exchangeSubTab === 'USD' ? '$' : '¥'}${weightOrForeign.toFixed(2)}`} (평가액: ₩{Math.round(currentVal).toLocaleString()})
                            </p>
                            <p className={`text-[11px] font-bold ${isGold ? 'text-amber-600' : 'text-blue-600'}`}>
                              손익: {Math.round(profit).toLocaleString()}원 ({profitRate.toFixed(2)}%)
                            </p>
                          </div>
                        )}

                        {phase.status === 'sold' && (
                          <div className="bg-emerald-50 rounded-2xl p-4 border border-emerald-100">
                            <p className="text-[11px] font-bold text-emerald-800 flex items-center gap-1">
                              <CheckCircle size={12}/> 매도 완료: {phase.sellDate}
                            </p>
                            <p className="text-[11px] font-bold text-emerald-600 mt-1">
                              매도환율/시세: ₩{phase.sellRate} | 실현손익: {(() => {
                                const bRate = phase.buyRate || (isGold ? GOLD_DEFAULT_RATE : 1);
                                const sRate = phase.sellRate || bRate;
                                const amtForeign = (isJPY && activeCat === 'exchange') ? (phase.amount / bRate) * 100 : phase.amount / bRate;
                                const pft = (isJPY && activeCat === 'exchange') ? (amtForeign * sRate) / 100 : amtForeign * sRate - phase.amount;
                                return `₩${Math.round(pft).toLocaleString()}`;
                              })()}
                            </p>
                          </div>
                        )}

                        <div className="flex gap-2 pt-2">
                          {(phase.status === 'completed' || !phase.status) && (
                            <button
                              onClick={() => updateItem(phase.id, { status: 'sold', sellDate: new Date().toISOString().split('T')[0] })}
                              className={`flex-1 ${isGold ? 'bg-gradient-to-r from-amber-500 to-orange-600' : 'bg-gradient-to-r from-purple-500 to-indigo-600'} text-white py-4 rounded-2xl font-black text-sm flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-all`}
                            >
                              <ShoppingCart size={18} />
                              매도 완료 처리
                            </button>
                          )}
                          
                          {phase.status !== 'sold' && (
                            <button
                              onClick={() => removeItem(phase.id)}
                              className="px-4 py-4 bg-gray-50 text-gray-400 rounded-2xl hover:text-rose-500 transition-colors"
                            >
                              <Trash2 size={18} />
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      ) : (
        /* Standard Asset Management (Stocks, Bond, etc.) */
        <div className="bg-white rounded-[2.5rem] p-6 border shadow-sm space-y-6">
           <div className="flex justify-between items-center">
            <h3 className="font-bold text-gray-800 text-lg flex items-center gap-2">
              {CATEGORIES.find(c => c.id === activeCat)?.icon}
              {CATEGORIES.find(c => c.id === activeCat)?.label} 내역
            </h3>
            <span className="bg-blue-50 text-blue-600 px-4 py-1.5 rounded-full font-black text-sm">
              ₩{filteredItems.reduce((s, i) => s + i.amount, 0).toLocaleString()}
            </span>
          </div>

          {showAddForm ? (
            <div className="bg-gray-50 rounded-3xl p-5 space-y-3 border border-gray-100 shadow-inner">
              <input 
                type="text" 
                placeholder="자산 명칭 (예: 삼성전자)" 
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full bg-white rounded-2xl px-4 py-3.5 text-sm font-bold outline-none border border-gray-100 focus:ring-2 focus:ring-blue-500"
              />
              <input 
                type="number" 
                placeholder="투자 금액 (원)" 
                value={newAmount}
                onChange={(e) => setNewAmount(e.target.value)}
                className="w-full bg-white rounded-2xl px-4 py-3.5 text-sm font-bold outline-none border border-gray-100 focus:ring-2 focus:ring-blue-500"
              />
              <textarea 
                placeholder="메모" 
                value={newMemo}
                onChange={(e) => setNewMemo(e.target.value)}
                className="w-full bg-white rounded-2xl px-4 py-3.5 text-sm font-bold outline-none border border-gray-100 focus:ring-2 focus:ring-blue-500 h-20"
              />
              <div className="flex gap-2">
                <button onClick={() => setShowAddForm(false)} className="flex-1 py-4 text-gray-400 font-bold text-sm bg-white rounded-2xl">취소</button>
                <button onClick={handleAddGeneralItem} className="flex-1 bg-blue-600 text-white py-4 rounded-2xl font-bold text-sm shadow-lg active:scale-95 transition-transform">추가하기</button>
              </div>
            </div>
          ) : (
            <button 
              onClick={() => setShowAddForm(true)}
              className="w-full py-5 border-2 border-dashed border-gray-100 rounded-[2rem] flex items-center justify-center gap-3 text-gray-400 font-bold hover:bg-gray-50 transition-all"
            >
              새로운 항목 추가
            </button>
          )}

          <div className="space-y-3">
            {filteredItems.map(item => (
              <div key={item.id} className="group flex justify-between items-center p-5 bg-gray-50 rounded-[1.8rem] border border-gray-100 hover:bg-white hover:shadow-lg transition-all">
                <div>
                  <p className="font-black text-gray-800">{item.name}</p>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">{item.date}</p>
                  {item.memo && <p className="text-[11px] text-gray-500 mt-1">{item.memo}</p>}
                </div>
                <div className="text-right flex items-center gap-4">
                  <p className="text-sm font-black text-blue-600">₩{item.amount.toLocaleString()}</p>
                  <button onClick={() => removeItem(item.id)} className="p-2 text-gray-200 hover:text-rose-500 transition-colors">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className={`p-5 rounded-[2rem] flex items-start gap-4 border ${activeCat === 'gold' ? 'bg-amber-50 border-amber-100' : 'bg-blue-50 border-blue-100'}`}>
        <div className={`bg-white p-2 rounded-xl shadow-sm ${activeCat === 'gold' ? 'text-amber-500' : 'text-blue-500'}`}>
          <Sparkles size={16} />
        </div>
        <p className={`text-[11px] leading-relaxed font-bold ${activeCat === 'gold' ? 'text-amber-700' : 'text-indigo-700'}`}>
          {activeCat === 'exchange' ? '외화 투자는 환차익 뿐만 아니라 자산 분산의 중요한 수단입니다.' : 
           activeCat === 'gold' ? '금은 경제 불확실성에 대비하는 가장 안전한 실물 자산 중 하나입니다.' :
           '정기적인 리밸런싱을 통해 목표 수익률을 유지하세요!'}
        </p>
      </div>
    </div>
  );
};

export default InvestmentScreen;
