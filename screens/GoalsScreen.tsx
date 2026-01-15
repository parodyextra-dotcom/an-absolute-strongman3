
import React, { useState, useMemo } from 'react';
import { Goals, BankBalance } from '../types';
import { Target, Flag, Trophy, Rocket, Landmark, Plus, Trash2 } from 'lucide-react';

interface Props {
  goals: Goals;
  onSave: (goals: Goals) => void;
  bankBalances: BankBalance[];
  onUpdateBalances: (balances: BankBalance[]) => void;
}

const GoalsScreen: React.FC<Props> = ({ goals, onSave, bankBalances, onUpdateBalances }) => {
  const [editingGoals, setEditingGoals] = useState(goals);
  const [newBankName, setNewBankName] = useState('');
  const [newBankBalance, setNewBankBalance] = useState('');

  const handleUpdate = (key: keyof Goals, val: string) => {
    const updated = { ...editingGoals, [key]: val };
    setEditingGoals(updated);
    onSave(updated);
  };

  const totalBalance = useMemo(() => {
    return bankBalances.reduce((sum, bank) => sum + bank.balance, 0);
  }, [bankBalances]);

  const addBank = () => {
    if (!newBankName || !newBankBalance) return;
    const balance = parseInt(newBankBalance);
    if (isNaN(balance)) return;

    onUpdateBalances([...bankBalances, { bankName: newBankName, balance }]);
    setNewBankName('');
    setNewBankBalance('');
  };

  const removeBank = (index: number) => {
    const updated = [...bankBalances];
    updated.splice(index, 1);
    onUpdateBalances(updated);
  };

  return (
    <div className="p-4 space-y-6">
      {/* 목표 달성 현황 */}
      <div className="bg-white p-6 rounded-3xl border shadow-sm space-y-4">
        <h3 className="font-bold text-gray-800 text-lg">목표 달성 현황</h3>
        <div className="bg-blue-50 rounded-2xl p-5 space-y-2">
          <p className="text-sm font-bold text-blue-600">현재 통장 잔고</p>
          <p className="text-3xl font-black text-blue-700">{totalBalance.toLocaleString()}원</p>
        </div>
      </div>

      {/* 은행별 통합잔고 */}
      <div className="bg-white p-6 rounded-3xl border shadow-sm space-y-6">
        <h3 className="font-bold text-gray-800 text-lg">은행별 통합잔고</h3>
        
        <div className="bg-blue-50 rounded-2xl p-5 space-y-2">
          <p className="text-sm font-bold text-blue-600">총 잔고</p>
          <p className="text-3xl font-black text-blue-700">{totalBalance.toLocaleString()}원</p>
        </div>

        <div className="space-y-3">
          {bankBalances.map((bank, index) => (
            <div key={index} className="flex justify-between items-center p-4 bg-gray-50 rounded-2xl border border-gray-100">
              <div>
                <p className="font-bold text-gray-800">{bank.bankName}</p>
                <p className="text-sm text-gray-500 font-medium">{bank.balance.toLocaleString()}원</p>
              </div>
              <button 
                onClick={() => removeBank(index)}
                className="text-rose-500 text-sm font-bold px-2 py-1 hover:bg-rose-50 rounded-lg transition"
              >
                삭제
              </button>
            </div>
          ))}
        </div>

        <div className="space-y-3 pt-4 border-t border-gray-100">
          <input 
            type="text"
            placeholder="은행명"
            value={newBankName}
            onChange={(e) => setNewBankName(e.target.value)}
            className="w-full bg-gray-50 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 border border-gray-100 transition"
          />
          <input 
            type="number"
            placeholder="잔고"
            value={newBankBalance}
            onChange={(e) => setNewBankBalance(e.target.value)}
            className="w-full bg-gray-50 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 border border-gray-100 transition"
          />
          <button 
            onClick={addBank}
            className="w-full bg-emerald-500 text-white py-4 rounded-xl font-bold text-lg hover:bg-emerald-600 active:scale-95 transition shadow-md"
          >
            은행 추가
          </button>
        </div>
      </div>

      {/* 재무 로드맵 */}
      <div className="space-y-1 pt-4">
        <h2 className="text-lg font-bold text-gray-800">재무 로드맵</h2>
        <p className="text-xs text-gray-400 font-medium">꿈을 현실로 만들기 위한 단계별 계획</p>
      </div>

      <div className="space-y-4">
        <GoalCard 
          icon={<Rocket className="text-indigo-500" />}
          title="7년 장기 목표"
          value={editingGoals.year7}
          placeholder="예: 7년 안에 내 집 마련"
          onChange={(v) => handleUpdate('year7', v)}
        />
        <GoalCard 
          icon={<Trophy className="text-amber-500" />}
          title="5년 중기 목표"
          value={editingGoals.year5}
          placeholder="예: 5년 안에 순자산 5억 달성"
          onChange={(v) => handleUpdate('year5', v)}
        />
        <GoalCard 
          icon={<Target className="text-blue-500" />}
          title="3년 중기 목표"
          value={editingGoals.year3}
          placeholder="예: 3년 안에 종잣돈 1억 모으기"
          onChange={(v) => handleUpdate('year3', v)}
        />
        <GoalCard 
          icon={<Flag className="text-emerald-500" />}
          title="올해의 목표"
          value={editingGoals.thisYear}
          placeholder="예: 매달 200만원 저축하기"
          onChange={(v) => handleUpdate('thisYear', v)}
        />
      </div>
    </div>
  );
};

const GoalCard: React.FC<{ icon: React.ReactNode, title: string, value: string, placeholder: string, onChange: (v: string) => void }> = ({ icon, title, value, placeholder, onChange }) => (
  <div className="bg-white p-6 rounded-3xl border shadow-sm space-y-4">
    <div className="flex items-center gap-3">
      <div className="bg-gray-50 p-2 rounded-xl">{icon}</div>
      <h3 className="font-bold text-gray-700">{title}</h3>
    </div>
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full bg-gray-50 rounded-2xl p-4 text-sm outline-none focus:ring-2 focus:ring-blue-500 transition border-none h-24 resize-none"
      placeholder={placeholder}
    />
  </div>
);

export default GoalsScreen;
