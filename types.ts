
export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  date: string;
  type: TransactionType;
  category: string;
  amount: number;
  paymentMethod: 'card' | 'cash';
  installment: number; // 0 for lump sum
  isNecessary: boolean;
  memo: string;
}

export interface Memo {
  id: string;
  content: string;
  date: string;
}

export interface BankBalance {
  bankName: string;
  balance: number;
}

export interface Goals {
  year7: string;
  year5: string;
  year3: string;
  thisYear: string;
}

export interface Categories {
  expense: string[];
  income: string[];
}

export type InvestmentCategory = 'exchange' | 'gold' | 'stock' | 'bond' | 'realestate' | 'other';

export interface InvestmentItem {
  id: string;
  category: InvestmentCategory;
  name: string; // 통화 코드(USD, JPY) 또는 자산명
  amount: number; // 매수 원금(KRW)
  date: string; // 매수일
  memo: string;
  // 환전 투자 전용 필드
  buyRate?: number;
  sellRate?: number;
  status?: 'pending' | 'completed' | 'sold';
  sellDate?: string;
}

export interface AppData {
  transactions: Transaction[];
  memos: Memo[];
  goals: Goals;
  bankBalances: BankBalance[];
  categories: Categories;
  investments: InvestmentItem[];
}
