
export enum TransactionType {
  INCOME = 'INCOME',
  EXPENSE = 'EXPENSE'
}

export enum AccountType {
  PRINTER_FUND = 'PRINTER_FUND',
  SHOP_FUND = 'SHOP_FUND'
}

export interface MaterialRoll {
  id: string;
  name: string;
  category: string;
  width: number;
  totalLength: number;
  usedLength: number;
  costPerSqm: number;
}

export interface IronBarStock {
  id: string;
  name: string; // وصف (مثلاً حديد 2×2)
  totalBars: number; // إجمالي عدد القضبان (6م)
  usedBars: number; // المستهلك
  costPerBar: number; // التكلفة علينا
  priceToClient: number; // السعر للزبون
}

export interface Employee {
  id: string;
  name: string;
  phone: string;
  specialty: string;
  salary: number;
  payCycle: 'DAILY' | 'WEEKLY' | 'MONTHLY';
  joinDate: string;
}

export interface Partner {
  id: string;
  name: string;
  percentage: number;
}

export interface ReceiptItem {
  id: string;
  workType: string;
  length: number;
  width: number;
  quantity: number;
  flexPrice: number;
  ironPrice: number;
  unitPrice: number;
  rollId?: string;
  ourCost: number;
}

export interface Receipt {
  id: string;
  clientName: string;
  clientPhone: string;
  clientAddress: string;
  date: string;
  items: ReceiptItem[];
  totalPrice: number;
  totalOurCost: number;
  totalNetProfit: number;
  paid: number;
  remaining: number;
  status: 'PENDING' | 'DELIVERED';
  notes: string;
  exchangeRate: number;
}

export interface ShopTransaction {
  id: string;
  type: TransactionType;
  amount: number;
  statement: string;
  date: string;
  notes: string;
  linkedDebtId?: string;
}

export interface Debt {
  id: string;
  personName: string;
  amount: number;
  type: 'OWED_TO_US' | 'OWED_BY_US';
  date: string;
  status: 'PENDING' | 'PAID';
  notes?: string;
}
