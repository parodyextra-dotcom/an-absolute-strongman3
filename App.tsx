
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  Home, 
  History, 
  BarChart3, 
  Target, 
  Settings, 
  Plus, 
  BrainCircuit,
  Calculator,
  Sprout,
  TrendingUp,
  Sparkles
} from 'lucide-react';
import { storage } from './services/storage';
import { getFinancialAdvice } from './services/gemini';
import { Transaction, Categories, Goals, TransactionType, BankBalance, InvestmentItem } from './types';

// Components
import Toast from './components/Toast';
import AddTransactionModal from './components/AddTransactionModal';
import CompoundCalculatorModal from './components/CompoundCalculatorModal';

// Screens
const HomeScreen = React.lazy(() => import('./screens/HomeScreen'));
const HistoryScreen = React.lazy(() => import('./screens/HistoryScreen'));
const StatsScreen = React.lazy(() => import('./screens/StatsScreen'));
const GoalsScreen = React.lazy(() => import('./screens/GoalsScreen'));
const InvestmentScreen = React.lazy(() => import('./screens/InvestmentScreen'));
const SajuScreen = React.lazy(() => import('./screens/SajuScreen'));
const SettingsScreen = React.lazy(() => import('./screens/SettingsScreen'));

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('home');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [investments, setInvestments] = useState<InvestmentItem[]>([]);
  const [goals, setGoals] = useState<Goals>({ year7: '', year5: '', year3: '', thisYear: '' });
  const [bankBalances, setBankBalances] = useState<BankBalance[]>([]);
  const [categories, setCategories] = useState<Categories>({
    expense: ['식비', '교통비', '통신비', '생활용품', '의료비', '교육비', '문화생활', '외식비', '세금공과금', '주유비', '기타비'],
    income: ['급여', '이자', '배당금', '기타수입']
  });
  
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error'} | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showCompoundModal, setShowCompoundModal] = useState(false);
  const [aiAdvice, setAiAdvice] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);

  // Load Initial Data
  useEffect(() => {
    const init = async () => {
      const savedTxs = await storage.get<Transaction[]>('transactions');
      const savedInvs = await storage.get<InvestmentItem[]>('investments');
      const savedGoals = await storage.get<Goals>('goals');
      const savedCats = await storage.get<Categories>('categories');
      const savedBanks = await storage.get<BankBalance[]>('bankBalances');

      if (savedTxs) setTransactions(savedTxs);
      if (savedInvs) setInvestments(savedInvs);
      if (savedGoals) setGoals(savedGoals);
      if (savedCats) setCategories(savedCats);
      if (savedBanks) setBankBalances(savedBanks || []);
    };
    init();
  }, []);

  // Save Data when state changes
  useEffect(() => { storage.set('transactions', transactions); }, [transactions]);
  useEffect(() => { storage.set('investments', investments); }, [investments]);
  useEffect(() => { storage.set('goals', goals); }, [goals]);
  useEffect(() => { storage.set('categories', categories); }, [categories]);
  useEffect(() => { storage.set('bankBalances', bankBalances); }, [bankBalances]);

  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const handleAddTransaction = (newTx: Omit<Transaction, 'id'>) => {
    const transactionWithId: Transaction = {
      ...newTx,
      id: Math.random().toString(36).substr(2, 9)
    };
    setTransactions(prev => [transactionWithId, ...prev]);
    showToast('기록이 추가되었습니다.');
  };

  const deleteTransaction = (id: string) => {
    const txToDelete = transactions.find(t => t.id === id);
    if (txToDelete) {
      setTransactions(prev => prev.filter(t => t.id !== id));
      showToast('삭제되었습니다.');
    }
  };

  const fetchAiAdvice = async () => {
    if (transactions.length === 0) {
      showToast('분석할 내역이 없습니다.', 'error');
      return;
    }
    setIsAiLoading(true);
    const advice = await getFinancialAdvice(transactions);
    setAiAdvice(advice);
    setIsAiLoading(false);
    showToast('AI 조언이 도착했습니다!');
  };

  return (
    <div className="max-w-md mx-auto bg-gray-50 min-h-screen pb-24 relative shadow-2xl">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-blue-600 px-4 py-4 flex justify-between items-center text-white shadow-md">
        <h1 className="text-xl font-bold flex flex-col leading-tight cursor-pointer" onClick={() => setActiveTab('home')}>
          <span>절대강자</span>
          <span>가계부</span>
        </h1>
        <div className="flex gap-2">
          <button 
            onClick={fetchAiAdvice}
            disabled={isAiLoading}
            className={`bg-white/20 p-2 rounded-lg backdrop-blur-sm transition-all active:scale-95 ${isAiLoading ? 'animate-pulse' : 'hover:bg-white/30'}`}
          >
             <BrainCircuit size={18} />
          </button>
          
          <button 
            onClick={() => setShowCompoundModal(true)}
            className="bg-white/20 p-2 rounded-lg backdrop-blur-sm flex items-center gap-1 hover:bg-white/30 transition-all active:scale-95"
          >
             <Calculator size={16} />
             <span className="text-xs font-bold">복리</span>
          </button>

          <div className="bg-white text-gray-800 px-3 py-1 rounded-full flex items-center gap-2 shadow-sm">
             <div className="bg-green-100 p-1 rounded-full">
               <Sprout size={14} className="text-green-600" />
             </div>
             <span className="text-xs font-bold whitespace-nowrap">기초수급자</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="animate-in fade-in slide-in-from-bottom-2 duration-500">
        <React.Suspense fallback={<div className="p-8 text-center text-gray-400 font-bold">데이터를 불러오는 중...</div>}>
          {activeTab === 'home' && <HomeScreen transactions={transactions} aiAdvice={aiAdvice} isAiLoading={isAiLoading} />}
          {activeTab === 'history' && <HistoryScreen transactions={transactions} onDelete={deleteTransaction} />}
          {activeTab === 'stats' && <StatsScreen transactions={transactions} />}
          {activeTab === 'goals' && <GoalsScreen goals={goals} onSave={setGoals} bankBalances={bankBalances} onUpdateBalances={setBankBalances} />}
          {activeTab === 'investment' && <InvestmentScreen investments={investments} onUpdateInvestments={setInvestments} />}
          {activeTab === 'saju' && <SajuScreen />}
          {activeTab === 'settings' && (
            <SettingsScreen 
              categories={categories} 
              onUpdateCategories={setCategories}
              onImport={(data) => {
                if (data.transactions) setTransactions(data.transactions);
                if (data.investments) setInvestments(data.investments);
                if (data.goals) setGoals(data.goals);
                if (data.categories) setCategories(data.categories);
                if (data.bankBalances) setBankBalances(data.bankBalances);
                showToast('데이터를 성공적으로 가져왔습니다.');
              }}
            />
          )}
        </React.Suspense>
      </main>

      {/* FAB - 투자/사주 탭에서는 숨김 */}
      {activeTab !== 'investment' && activeTab !== 'saju' && (
        <button 
          onClick={() => setShowAddModal(true)}
          className="fixed bottom-24 left-1/2 -translate-x-1/2 w-16 h-16 bg-blue-600 text-white rounded-full shadow-2xl flex items-center justify-center hover:bg-blue-700 active:scale-90 transition-all z-40 border-4 border-white"
        >
          <Plus size={36} />
        </button>
      )}

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white/95 backdrop-blur-md border-t flex justify-around items-center py-2 px-1 safe-bottom z-50 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
        <NavItem active={activeTab === 'home'} icon={<Home size={20}/>} label="홈" onClick={() => setActiveTab('home')} />
        <NavItem active={activeTab === 'history'} icon={<History size={20}/>} label="내역" onClick={() => setActiveTab('history')} />
        <NavItem active={activeTab === 'stats'} icon={<BarChart3 size={20}/>} label="통계" onClick={() => setActiveTab('stats')} />
        <NavItem active={activeTab === 'goals'} icon={<Target size={20}/>} label="목표" onClick={() => setActiveTab('goals')} />
        <NavItem active={activeTab === 'investment'} icon={<TrendingUp size={20}/>} label="투자" onClick={() => setActiveTab('investment')} />
        <NavItem active={activeTab === 'saju'} icon={<Sparkles size={20}/>} label="사주" onClick={() => setActiveTab('saju')} />
        <NavItem active={activeTab === 'settings'} icon={<Settings size={20}/>} label="설정" onClick={() => setActiveTab('settings')} />
      </nav>

      {/* Modals & Toasts */}
      {showAddModal && <AddTransactionModal onClose={() => setShowAddModal(false)} onSave={handleAddTransaction} categories={categories} />}
      {showCompoundModal && <CompoundCalculatorModal onClose={() => setShowCompoundModal(false)} />}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

const NavItem: React.FC<{ active: boolean; icon: React.ReactNode; label: string; onClick: () => void }> = ({ active, icon, label, onClick }) => (
  <button onClick={onClick} className={`flex-1 flex flex-col items-center gap-1 transition-all py-1 rounded-xl ${active ? 'text-blue-600' : 'text-gray-400'}`}>
    {icon}
    <span className={`text-[10px] font-bold`}>{label}</span>
  </button>
);

export default App;
