
import React, { useState, useEffect, useMemo } from 'react';
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, Printer, ShoppingBag, Users, ClipboardList, Plus, Trash2, 
  X, Calculator, DollarSign, ArrowUpRight, ArrowDownLeft, AlertCircle, 
  Settings, Save, Search, UserPlus, FileText, Package, Ruler, Wallet, 
  Calendar, Phone, MapPin, ChevronLeft, Moon, Sun, Menu, CheckCircle2,
  HandCoins, FileDown, Loader2, Printer as PrinterIcon, Box, History, Lock,
  TrendingUp, RefreshCw, Layers, AlignRight, Tag, Receipt as ReceiptIcon,
  Unlock, KeyRound, Check, Construction, UserCog, Briefcase, PhoneCall,
  Coins, Scale, CreditCard
} from 'lucide-react';
import { 
  TransactionType, AccountType, MaterialRoll, Partner, Receipt, 
  ReceiptItem, ShopTransaction, Debt, IronBarStock, Employee 
} from './types';

// --- Branding ---
const AtakitLogo: React.FC<{ className?: string }> = ({ className = "w-10 h-10" }) => (
  <div className={`${className} overflow-hidden rounded-[2.5rem] bg-white flex items-center justify-center p-1 border-2 border-orange-500 shadow-lg`}>
    <img src="logo.png" alt="Atakit Logo" className="w-full h-full object-contain" onError={(e) => {
      (e.target as HTMLImageElement).src = 'https://api.dicebear.com/7.x/initials/svg?seed=AT&backgroundColor=f59e0b';
    }} />
  </div>
);

// --- Helpers ---
const formatUSD = (amount: number, rate: number) => {
  if (!rate || rate <= 0) return "0.00 $";
  return (amount / rate).toFixed(2) + " $";
};

const useDarkMode = (): ['light' | 'dark', (theme: 'light' | 'dark') => void] => {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('at_theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    localStorage.setItem('at_theme', theme);
  }, [theme]);

  return [theme, setTheme];
};

// --- Components ---

const LoginScreen: React.FC<{ onLogin: () => void }> = ({ onLogin }) => {
  const [pass, setPass] = useState('');
  const [error, setError] = useState(false);
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pass.toUpperCase() === 'AZOO') onLogin();
    else { setError(true); setTimeout(() => setError(false), 1000); }
  };
  return (
    <div className="fixed inset-0 z-[1000] bg-slate-900 flex items-center justify-center p-6 overflow-hidden">
      <div className={`w-full max-w-md bg-white/10 backdrop-blur-2xl border border-white/20 p-10 rounded-[3.5rem] shadow-2xl transition-all duration-300 ${error ? 'shake-animation border-rose-500/50' : ''}`}>
        <div className="flex flex-col items-center text-center mb-10">
          <AtakitLogo className="w-24 h-24 mb-6" />
          <h1 className="text-3xl font-black text-white mb-2 tracking-tight">نظام أتاكيت المحاسبي</h1>
          <p className="text-slate-400 font-bold">بإدارة عزو PRO</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="relative">
            <KeyRound className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input type="password" placeholder="أدخل كلمة السر" className="w-full pr-12 pl-4 py-5 bg-white/5 border border-white/10 rounded-3xl text-white text-center text-2xl font-black tracking-widest focus:ring-4 focus:ring-orange-500/50 outline-none" value={pass} onChange={e => setPass(e.target.value)} autoFocus />
          </div>
          <button type="submit" className="w-full py-5 bg-orange-600 hover:bg-orange-500 text-white rounded-3xl font-black text-xl shadow-xl flex items-center justify-center gap-3">
            <Unlock size={24} /> دخول للنظام
          </button>
        </form>
        {error && <p className="text-center text-rose-400 mt-6 font-black animate-bounce">كلمة السر خاطئة!</p>}
      </div>
    </div>
  );
};

const InvoicesManager: React.FC<{ 
  receipts: Receipt[]; rolls: MaterialRoll[]; rate: number; title: string; isShop?: boolean; 
  onAdd: (r: Receipt) => void; onDelete: (id: string) => void; onPrint: (r: Receipt) => void; onPayBalance: (id: string) => void;
}> = ({ receipts, rolls, rate, title, isShop = false, onAdd, onDelete, onPrint, onPayBalance }) => {
  const [showForm, setShowForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [items, setItems] = useState<ReceiptItem[]>([]);
  const [newR, setNewR] = useState<Partial<Receipt>>({ clientName: '', clientPhone: '', clientAddress: '', notes: '', date: new Date().toISOString().split('T')[0], paid: 0 });
  const [curItem, setCurItem] = useState<Partial<ReceiptItem>>({ workType: '', length: 1, width: 1, quantity: 1, flexPrice: 0, ironPrice: 0, unitPrice: 0 });

  const addItem = () => {
    if (!curItem.workType) return;
    const unitPrice = (curItem.flexPrice || 0) + (curItem.ironPrice || 0) + (curItem.unitPrice || 0);
    setItems([...items, { ...curItem as ReceiptItem, id: Date.now().toString(), unitPrice, ourCost: 0 }]);
    setCurItem({ workType: '', length: 1, width: 1, quantity: 1, flexPrice: 0, ironPrice: 0, unitPrice: 0 });
  };

  const totalPrice = items.reduce((acc, i) => acc + (i.unitPrice * i.quantity), 0);
  const filtered = receipts.filter(r => r.clientName.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="p-4 md:p-10 max-w-6xl mx-auto space-y-8 animate-in fade-in pb-24">
      <div className="flex flex-col md:flex-row justify-between items-center gap-6">
        <h2 className="text-3xl font-black flex items-center gap-3">{isShop ? <ShoppingBag className="text-emerald-500"/> : <Printer className="text-orange-500"/>} {title}</h2>
        <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
          <input type="text" placeholder="ابحث باسم الزبون..." className="p-3 bg-white dark:bg-slate-900 rounded-2xl border shadow-sm font-bold w-full md:w-64" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
          <button onClick={() => setShowForm(!showForm)} className={`px-8 py-3 rounded-2xl font-black text-white shadow-xl flex items-center justify-center gap-2 ${isShop ? 'bg-emerald-600' : 'bg-orange-600'}`}>{showForm ? <X/> : <Plus/>} {showForm ? 'إلغاء' : 'فاتورة جديدة'}</button>
        </div>
      </div>

      {showForm && (
        <div className="bg-white dark:bg-slate-900 p-8 rounded-[3rem] border shadow-2xl space-y-8 animate-in zoom-in-95">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <input type="text" placeholder="اسم الزبون" className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl font-bold" onChange={e => setNewR({...newR, clientName: e.target.value})}/>
            <input type="text" placeholder="رقم الهاتف" className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl font-bold" onChange={e => setNewR({...newR, clientPhone: e.target.value})}/>
            <input type="date" value={newR.date} className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl font-bold" onChange={e => setNewR({...newR, date: e.target.value})}/>
          </div>
          <div className="p-6 bg-slate-50 dark:bg-slate-800/40 rounded-[2rem] border-2 border-dashed">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
              <input type="text" placeholder="البيان" value={curItem.workType} className="md:col-span-2 p-3 rounded-xl border font-bold" onChange={e => setCurItem({...curItem, workType: e.target.value})}/>
              <input type="number" placeholder="السعر" className="p-3 rounded-xl border font-bold" onChange={e => setCurItem({...curItem, unitPrice: Number(e.target.value)})}/>
              <input type="number" placeholder="العدد" value={curItem.quantity} className="p-3 rounded-xl border font-bold" onChange={e => setCurItem({...curItem, quantity: Number(e.target.value)})}/>
              <button onClick={addItem} className="bg-slate-900 text-white p-3 rounded-xl font-black">إضافة</button>
            </div>
            {items.map((item, idx) => (
              <div key={idx} className="mt-4 flex justify-between bg-white dark:bg-slate-900 p-4 rounded-xl border shadow-sm">
                <span className="font-bold">{item.workType} ({item.quantity})</span>
                <span className="font-black text-orange-600">{(item.unitPrice * item.quantity).toLocaleString()}</span>
              </div>
            ))}
          </div>
          <div className="flex flex-col md:flex-row justify-between items-center pt-6 border-t gap-6">
            <h2 className="text-4xl font-black font-mono">{totalPrice.toLocaleString()} ل.س</h2>
            <div className="flex gap-4">
              <input type="number" placeholder="الواصل" className="w-32 p-4 bg-emerald-50 dark:bg-emerald-950/20 rounded-2xl font-black text-center" onChange={e => setNewR({...newR, paid: Number(e.target.value)})}/>
              <button onClick={() => { onAdd({...newR as Receipt, id: Date.now().toString(), items, totalPrice, totalOurCost:0, totalNetProfit:totalPrice, remaining: totalPrice - (newR.paid || 0), status:'PENDING', exchangeRate: rate}); setShowForm(false); setItems([]); }} className="px-12 py-4 bg-orange-600 text-white rounded-[2rem] font-black text-xl">حفظ الفاتورة</button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4">
        {filtered.map(r => (
          <div key={r.id} className="bg-white dark:bg-slate-900 p-6 rounded-[2.5rem] border shadow-sm flex flex-col md:flex-row justify-between items-center gap-6 group">
            <div className="flex items-center gap-4">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${r.remaining > 0 ? 'bg-rose-50 text-rose-500' : 'bg-emerald-50 text-emerald-500'}`}>{r.remaining > 0 ? <AlertCircle/> : <CheckCircle2/>}</div>
              <div><h4 className="font-black text-xl">{r.clientName}</h4><p className="text-xs font-bold text-slate-400">{r.date}</p></div>
            </div>
            <div className="flex gap-8 px-6 py-3 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border">
              <div className="text-center font-black">
                <p className="text-[10px] text-slate-400">الإجمالي</p>
                <p>{r.totalPrice.toLocaleString()}</p>
              </div>
              <div className="text-center font-black">
                <p className="text-[10px] text-rose-500">المتبقي</p>
                <p className={r.remaining > 0 ? 'text-rose-600' : 'text-emerald-500'}>{r.remaining.toLocaleString()}</p>
              </div>
            </div>
            <div className="flex gap-2">
              {r.remaining > 0 && <button onClick={() => onPayBalance(r.id)} className="p-4 bg-emerald-600 text-white rounded-2xl font-black text-sm flex items-center gap-2"><DollarSign size={18}/> تسديد</button>}
              <button onClick={() => onPrint(r)} className="p-4 bg-slate-900 text-white rounded-2xl"><PrinterIcon size={18}/></button>
              <button onClick={() => onDelete(r.id)} className="p-4 text-slate-300 hover:text-rose-500"><Trash2 size={18}/></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const ShopLedger: React.FC<{ transactions: ShopTransaction[]; rate: number; onAdd: any; onDelete: any }> = ({ transactions, rate, onAdd, onDelete }) => {
  const [showForm, setShowForm] = useState(false);
  const [newT, setNewT] = useState<Partial<ShopTransaction>>({ type: TransactionType.EXPENSE, date: new Date().toISOString().split('T')[0] });
  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto space-y-8 animate-in fade-in pb-24">
      <div className="flex flex-col md:flex-row justify-between items-center bg-white dark:bg-slate-900 p-8 rounded-[3rem] shadow-sm border gap-6">
        <h2 className="text-2xl font-black flex items-center gap-3"><ShoppingBag className="text-emerald-500"/> حركة الصندوق</h2>
        <button onClick={() => setShowForm(!showForm)} className="w-full md:w-auto bg-slate-900 text-white px-8 py-3 rounded-2xl font-black shadow-xl flex items-center justify-center gap-2 transition-all">
          {showForm ? <X/> : <Plus/>} تسجيل حركة يدوية
        </button>
      </div>
      {showForm && (
        <form onSubmit={e => { e.preventDefault(); onAdd({...newT as ShopTransaction, id: Date.now().toString()}); setShowForm(false); }} className="bg-white dark:bg-slate-900 p-8 rounded-[3rem] border shadow-2xl grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex gap-2">
            <button type="button" onClick={() => setNewT({...newT, type: TransactionType.INCOME})} className={`flex-1 p-4 rounded-xl font-black ${newT.type === TransactionType.INCOME ? 'bg-emerald-500 text-white shadow-lg' : 'bg-slate-100 dark:bg-slate-800'}`}>مقبوض (+)</button>
            <button type="button" onClick={() => setNewT({...newT, type: TransactionType.EXPENSE})} className={`flex-1 p-4 rounded-xl font-black ${newT.type === TransactionType.EXPENSE ? 'bg-rose-500 text-white shadow-lg' : 'bg-slate-100 dark:bg-slate-800'}`}>مدفوع (-)</button>
          </div>
          <input type="number" placeholder="المبلغ (ل.س)" className="p-4 rounded-xl border font-black text-xl text-center" required onChange={e => setNewT({...newT, amount: Number(e.target.value)})}/>
          <input type="text" placeholder="البيان" className="p-4 rounded-xl border font-bold" required onChange={e => setNewT({...newT, statement: e.target.value})}/>
          <button type="submit" className="md:col-span-2 bg-orange-600 text-white p-5 rounded-2xl font-black">تأكيد العملية</button>
        </form>
      )}
      <div className="bg-white dark:bg-slate-900 rounded-[3rem] border overflow-hidden shadow-sm">
        <table className="w-full text-right">
          <thead className="bg-slate-50 dark:bg-slate-800 text-[10px] font-black uppercase text-slate-400">
            <tr><th className="p-6">التاريخ</th><th className="p-6">البيان</th><th className="p-6">المبلغ</th><th className="p-6 text-center">حذف</th></tr>
          </thead>
          <tbody className="divide-y font-bold">
            {transactions.map(t => (
              <tr key={t.id} className="hover:bg-slate-50 transition-all">
                <td className="p-6 text-slate-400 text-sm">{t.date}</td>
                <td className="p-6">{t.statement}</td>
                <td className={`p-6 font-black ${t.type === TransactionType.INCOME ? 'text-emerald-500' : 'text-rose-500'}`}>
                  {t.type === TransactionType.INCOME ? '+' : '-'}{t.amount.toLocaleString()}
                </td>
                <td className="p-6 text-center">
                  <button onClick={() => onDelete(t.id)} className="text-slate-200 hover:text-rose-500"><Trash2 size={18}/></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const IronBarManager: React.FC<{ 
  stock: IronBarStock[]; 
  onAdd: (item: IronBarStock) => void;
  onUpdate: (id: string, used: number) => void;
  onDelete: (id: string) => void;
}> = ({ stock, onAdd, onUpdate, onDelete }) => {
  const [showAdd, setShowAdd] = useState(false);
  const [newIron, setNewIron] = useState<Partial<IronBarStock>>({ name: '', totalBars: 0, usedBars: 0, costPerBar: 0, priceToClient: 0 });

  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto space-y-8 animate-in fade-in pb-24">
      <div className="flex flex-col md:flex-row justify-between items-center bg-white dark:bg-slate-900 p-8 rounded-[3rem] shadow-sm border gap-6">
        <h2 className="text-2xl font-black flex items-center gap-3"><Construction className="text-orange-500"/> مستودع الحديد (6 متر)</h2>
        <button onClick={() => setShowAdd(!showAdd)} className="w-full md:w-auto bg-slate-900 text-white px-8 py-3 rounded-2xl font-black shadow-xl flex items-center justify-center gap-2 transition-all">
          {showAdd ? <X/> : <Plus/>} شراء حديد جديد
        </button>
      </div>
      {showAdd && (
        <div className="bg-white dark:bg-slate-900 p-8 rounded-[3rem] border shadow-2xl space-y-6 animate-in slide-in-from-top-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <input type="text" placeholder="نوع الحديد" className="p-4 rounded-xl border font-bold" onChange={e => setNewIron({...newIron, name: e.target.value})}/>
            <input type="number" placeholder="عدد القضبان" className="p-4 rounded-xl border font-bold" onChange={e => setNewIron({...newIron, totalBars: Number(e.target.value)})}/>
            <input type="number" placeholder="تكلفة القضيب" className="p-4 rounded-xl border font-bold" onChange={e => setNewIron({...newIron, costPerBar: Number(e.target.value)})}/>
            <input type="number" placeholder="سعر الزبون" className="p-4 rounded-xl border font-bold" onChange={e => setNewIron({...newIron, priceToClient: Number(e.target.value)})}/>
            <button onClick={() => { onAdd({...newIron as IronBarStock, id: Date.now().toString(), usedBars: 0}); setShowAdd(false); }} className="bg-orange-600 text-white p-4 rounded-xl font-black">حفظ وخصم من الصندوق</button>
          </div>
          <p className="text-xs text-slate-400 text-center font-bold font-mono">سيتم خصم مبلغ ({(newIron.totalBars||0)*(newIron.costPerBar||0)}) ل.س من الصندوق تلقائياً</p>
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {stock.map(item => {
          const available = item.totalBars - item.usedBars;
          const totalProfit = (item.priceToClient - item.costPerBar) * item.usedBars;
          return (
            <div key={item.id} className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border shadow-sm relative overflow-hidden group">
              <button onClick={() => onDelete(item.id)} className="absolute top-6 left-6 text-slate-200 hover:text-rose-500 transition-colors"><Trash2 size={18}/></button>
              <h4 className="font-black text-2xl mb-1">{item.name}</h4>
              <div className="grid grid-cols-3 gap-3 my-6">
                <div className="bg-slate-50 p-4 rounded-2xl text-center">
                  <p className="text-[10px] text-slate-400 font-black">متوفر</p>
                  <p className="text-2xl font-black text-slate-900">{available}</p>
                </div>
                <div className="bg-rose-50 p-4 rounded-2xl text-center">
                  <p className="text-[10px] text-rose-400 font-black">مستهلك</p>
                  <p className="text-2xl font-black text-rose-600">{item.usedBars}</p>
                </div>
                <div className="bg-emerald-50 p-4 rounded-2xl text-center">
                  <p className="text-[10px] text-emerald-400 font-black">الربح</p>
                  <p className="text-2xl font-black text-emerald-600">{totalProfit.toLocaleString()}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <input type="number" placeholder="كم قضيب استهلكنا؟" className="flex-1 p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl font-bold border-none" onKeyDown={e => { if(e.key==='Enter') { onUpdate(item.id, Number((e.target as HTMLInputElement).value)); (e.target as HTMLInputElement).value = ''; } }} />
                <div className="bg-slate-900 text-white p-4 rounded-2xl text-center">
                  <p className="text-[8px] opacity-50 font-black">السعر للزبون</p>
                  <p className="font-black">{item.priceToClient.toLocaleString()}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const EmployeeManager: React.FC<{
  employees: Employee[];
  onAdd: (emp: Employee) => void;
  onDelete: (id: string) => void;
  onUpdate: (emp: Employee) => void;
  onPaySalary: (emp: Employee) => void;
}> = ({ employees, onAdd, onDelete, onUpdate, onPaySalary }) => {
  const [showForm, setShowForm] = useState(false);
  const [newE, setNewE] = useState<Partial<Employee>>({ name: '', phone: '', specialty: '', salary: 0, payCycle: 'MONTHLY', joinDate: new Date().toISOString().split('T')[0] });
  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto space-y-8 animate-in fade-in pb-24">
      <div className="flex flex-col md:flex-row justify-between items-center bg-white dark:bg-slate-900 p-8 rounded-[3rem] shadow-sm border gap-6">
        <h2 className="text-2xl font-black flex items-center gap-3"><Users className="text-emerald-500"/> إدارة العمال والرواتب</h2>
        <button onClick={() => setShowForm(!showForm)} className="w-full md:w-auto bg-slate-900 text-white px-8 py-3 rounded-2xl font-black shadow-xl flex items-center justify-center gap-2 transition-all">
          {showForm ? <X/> : <Plus/>} إضافة موظف
        </button>
      </div>
      {showForm && (
        <form onSubmit={e => { e.preventDefault(); onAdd({...newE as Employee, id: Date.now().toString()}); setShowForm(false); }} className="bg-white dark:bg-slate-900 p-8 rounded-[3rem] border shadow-2xl grid grid-cols-1 md:grid-cols-2 gap-6 animate-in slide-in-from-top-4">
          <input type="text" placeholder="اسم الموظف" className="p-4 rounded-xl border font-bold" required onChange={e => setNewE({...newE, name: e.target.value})}/>
          <input type="text" placeholder="رقم التواصل" className="p-4 rounded-xl border font-bold" required onChange={e => setNewE({...newE, phone: e.target.value})}/>
          <input type="text" placeholder="الاختصاص" className="p-4 rounded-xl border font-bold" required onChange={e => setNewE({...newE, specialty: e.target.value})}/>
          <div className="flex gap-2">
            <input type="number" placeholder="الراتب" className="flex-1 p-4 rounded-xl border font-black" required onChange={e => setNewE({...newE, salary: Number(e.target.value)})}/>
            <select className="p-4 rounded-xl border font-bold bg-white dark:bg-slate-900" onChange={e => setNewE({...newE, payCycle: e.target.value as any})}>
              <option value="DAILY">يومي</option><option value="WEEKLY">أسبوعي</option><option value="MONTHLY">شهري</option>
            </select>
          </div>
          <button type="submit" className="md:col-span-2 bg-emerald-600 text-white p-5 rounded-2xl font-black shadow-xl">تثبيت بيانات الموظف</button>
        </form>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {employees.map(emp => (
          <div key={emp.id} className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border shadow-sm group relative overflow-hidden">
            <div className="absolute top-0 right-0 w-2 h-full bg-emerald-500"></div>
            <div className="flex justify-between mb-4">
              <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center"><Briefcase className="text-slate-400"/></div>
              <button onClick={() => onDelete(emp.id)} className="text-slate-200 hover:text-rose-500"><Trash2 size={18}/></button>
            </div>
            <h4 className="text-2xl font-black mb-1">{emp.name}</h4>
            <p className="text-emerald-500 font-bold text-sm mb-4">{emp.specialty}</p>
            <div className="space-y-2 mb-8">
              <div className="flex items-center gap-2 text-slate-500 font-bold"><Phone size={14}/> {emp.phone}</div>
              <div className="flex items-center gap-2 text-slate-900 font-black"><Coins size={14}/> {emp.salary.toLocaleString()} / <span className="text-slate-400 text-xs font-bold">{emp.payCycle === 'DAILY' ? 'يوم' : emp.payCycle === 'WEEKLY' ? 'أسبوع' : 'شهر'}</span></div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => onPaySalary(emp)} className="flex-1 bg-emerald-600 text-white py-3 rounded-xl font-black text-xs flex items-center justify-center gap-2"><CreditCard size={14}/> صرف الراتب</button>
              <button onClick={() => { const s = prompt("الراتب الجديد:", emp.salary.toString()); if(s) onUpdate({...emp, salary: Number(s)}); }} className="bg-slate-100 dark:bg-slate-800 text-slate-600 px-4 py-3 rounded-xl font-black text-xs">تعديل</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const DebtManager: React.FC<{ debts: Debt[]; onAdd: any; onDelete: any }> = ({ debts, onAdd, onDelete }) => {
  const [showForm, setShowForm] = useState(false);
  const [newD, setNewD] = useState<Partial<Debt>>({ type: 'OWED_TO_US', status: 'PENDING', date: new Date().toISOString().split('T')[0] });
  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto space-y-8 animate-in fade-in pb-24">
      <div className="flex flex-col md:flex-row justify-between items-center bg-white dark:bg-slate-900 p-8 rounded-[3rem] shadow-sm border gap-6">
        <h2 className="text-2xl font-black flex items-center gap-3"><HandCoins className="text-orange-500"/> سجل الديون</h2>
        <button onClick={() => setShowForm(!showForm)} className="w-full md:w-auto bg-slate-900 text-white px-8 py-3 rounded-2xl font-black shadow-xl flex items-center justify-center gap-2 transition-all">
          {showForm ? <X/> : <Plus/>} إضافة التزام مالي
        </button>
      </div>
      {showForm && (
        <form onSubmit={e => { e.preventDefault(); onAdd({...newD as Debt, id: Date.now().toString()}); setShowForm(false); }} className="bg-white dark:bg-slate-900 p-8 rounded-[3rem] border shadow-2xl grid grid-cols-1 md:grid-cols-2 gap-6 animate-in slide-in-from-top-4">
          <div className="flex gap-2">
            <button type="button" onClick={() => setNewD({...newD, type: 'OWED_TO_US'})} className={`flex-1 p-4 rounded-xl font-black ${newD.type === 'OWED_TO_US' ? 'bg-orange-500 text-white shadow-lg' : 'bg-slate-100 dark:bg-slate-800'}`}>لنا (+)</button>
            <button type="button" onClick={() => setNewD({...newD, type: 'OWED_BY_US'})} className={`flex-1 p-4 rounded-xl font-black ${newD.type === 'OWED_BY_US' ? 'bg-rose-500 text-white shadow-lg' : 'bg-slate-100 dark:bg-slate-800'}`}>علينا (-)</button>
          </div>
          <input type="text" placeholder="اسم الشخص" className="p-4 rounded-xl border font-bold" required onChange={e => setNewD({...newD, personName: e.target.value})}/>
          <input type="number" placeholder="المبلغ" className="p-4 rounded-xl border font-black text-xl text-center" required onChange={e => setNewD({...newD, amount: Number(e.target.value)})}/>
          <button type="submit" className="md:col-span-2 bg-orange-600 text-white p-5 rounded-2xl font-black shadow-xl">حفظ الدين</button>
        </form>
      )}
      <div className="space-y-4">
        {debts.map(d => (
          <div key={d.id} className="bg-white dark:bg-slate-900 p-6 rounded-[2.5rem] border shadow-sm flex flex-col md:flex-row justify-between items-center gap-6 group">
            <div className="flex items-center gap-4">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${d.type === 'OWED_TO_US' ? 'bg-orange-50 text-orange-500' : 'bg-rose-50 text-rose-500'}`}>{d.type === 'OWED_TO_US' ? <ArrowUpRight/> : <ArrowDownLeft/>}</div>
              <div><h4 className="font-black text-xl">{d.personName}</h4><p className="text-xs font-bold text-slate-400">{d.date}</p></div>
            </div>
            <div className="font-black text-2xl">{d.amount.toLocaleString()} ل.س</div>
            <button onClick={() => onDelete(d.id)} className="p-4 text-slate-300 hover:text-rose-500"><Trash2 size={22}/></button>
          </div>
        ))}
      </div>
    </div>
  );
};

const ProfessionalInvoice: React.FC<{ receipt: Receipt | null; onClose: () => void }> = ({ receipt, onClose }) => {
  if (!receipt) return null;
  return (
    <div className="fixed inset-0 z-[500] bg-black/80 backdrop-blur-xl flex flex-col overflow-y-auto no-print">
      <div className="max-w-4xl mx-auto w-full p-6 flex justify-between items-center sticky top-0 bg-white dark:bg-slate-900 rounded-b-3xl">
        <button onClick={onClose} className="p-3 bg-slate-100 rounded-xl"><X/></button>
        <button onClick={() => window.print()} className="bg-orange-600 text-white px-8 py-3 rounded-xl font-black flex items-center gap-2"><PrinterIcon/> طباعة الفاتورة</button>
      </div>
      <div id="printable-invoice-root" className="bg-white w-[210mm] min-h-[297mm] mx-auto p-12 relative text-slate-900 shadow-2xl my-10" style={{ direction: 'rtl' }}>
        <div className="flex justify-between border-b-4 border-orange-600 pb-8 mb-10">
          <AtakitLogo className="w-28 h-28" /><div className="text-right">
            <h1 className="text-6xl font-black text-slate-900 mb-2">مطبعة أتاكيت</h1>
            <p className="text-orange-600 font-black text-lg">ATAKIT ADVERTISING</p>
          </div>
        </div>
        <div className="flex justify-between mb-10 bg-slate-50 p-8 rounded-[2rem] border">
          <div><p className="text-[10px] font-black text-slate-400 mb-2 uppercase">السادة / الزبون المحترم</p><h2 className="text-4xl font-black text-slate-900">{receipt.clientName}</h2></div>
          <div className="text-left"><p className="font-black">#{receipt.id.slice(-6)}</p><p className="font-bold text-slate-500">{receipt.date}</p></div>
        </div>
        <table className="w-full text-right border-collapse mb-10">
          <thead className="bg-slate-900 text-white"><tr className="text-xs font-black uppercase tracking-widest"><th className="p-6">البيان</th><th className="p-6 text-center">العدد</th><th className="p-6 text-left">الإجمالي</th></tr></thead>
          <tbody className="divide-y divide-slate-200">
            {receipt.items.map((item, idx) => (
              <tr key={idx} className="hover:bg-slate-50">
                <td className="p-6 font-black text-xl">{item.workType}</td>
                <td className="p-6 text-center font-black text-lg">{item.quantity}</td>
                <td className="p-6 text-left font-black text-xl">{(item.unitPrice * item.quantity).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="flex justify-end pt-4">
          <div className="bg-slate-900 text-white p-12 rounded-[3.5rem] min-w-[400px] space-y-4">
            <div className="flex justify-between items-center border-b border-white/10 pb-4"><span>الإجمالي</span><span className="text-3xl font-black font-mono">{receipt.totalPrice.toLocaleString()}</span></div>
            <div className="flex justify-between items-center border-b border-white/10 pb-4 text-emerald-400"><span>الواصل</span><span className="text-3xl font-black font-mono">{receipt.paid.toLocaleString()}</span></div>
            <div className="flex justify-between items-center text-orange-500 pt-4"><span>الباقي</span><span className="text-5xl font-black font-mono">{receipt.remaining.toLocaleString()}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
};

const DashboardContent: React.FC<{ printerProfit: number; shopBalance: number; rate: number; receipts: Receipt[]; transactions: ShopTransaction[]; debts: Debt[]; }> = ({ printerProfit, shopBalance, rate, receipts, transactions, debts }) => {
  const [analysis, setAnalysis] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const getAIAnalysis = async () => {
    setLoading(true);
    try {
      const { analyzeFinance } = await import('./services/geminiService');
      const result = await analyzeFinance(transactions, debts);
      setAnalysis(result);
    } catch (e) { setAnalysis("عذراً، لم أستطع تحليل البيانات حالياً."); } finally { setLoading(false); }
  };
  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-8 animate-in fade-in pb-24 h-full overflow-y-auto">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-orange-600 text-white p-8 rounded-[3rem] shadow-xl shadow-orange-600/20"><p className="text-xs font-black opacity-70 uppercase mb-2">أرباح المطبعة</p><h2 className="text-4xl font-black font-mono">{printerProfit.toLocaleString()} <small className="text-sm">ل.س</small></h2></div>
        <div className="bg-emerald-600 text-white p-8 rounded-[3rem] shadow-xl shadow-emerald-600/20"><p className="text-xs font-black opacity-70 uppercase mb-2">صندوق المحل</p><h2 className="text-4xl font-black font-mono">{shopBalance.toLocaleString()} <small className="text-sm">ل.س</small></h2></div>
        <div className="bg-slate-900 text-white p-8 rounded-[3rem] shadow-xl flex justify-between items-center"><div><p className="text-xs opacity-70 mb-2">الدولار</p><h2 className="text-3xl font-black">{rate.toLocaleString()}</h2></div><TrendingUp className="text-orange-500" size={40}/></div>
      </div>
      <div className="bg-white dark:bg-slate-900 p-8 rounded-[3rem] border shadow-sm space-y-6">
        <div className="flex justify-between items-center"><h3 className="text-xl font-black flex items-center gap-2"><RefreshCw className={loading ? 'animate-spin' : ''}/> مساعد عزو الذكي</h3><button onClick={getAIAnalysis} disabled={loading} className="bg-slate-900 text-white px-6 py-2 rounded-xl font-black text-sm">{loading ? <Loader2 className="animate-spin" size={16}/> : 'تحديث التحليل'}</button></div>
        <div className="bg-slate-50 dark:bg-slate-800 p-6 rounded-3xl border border-dashed">{analysis ? <p className="text-lg font-bold leading-relaxed whitespace-pre-wrap">{analysis}</p> : <p className="text-slate-400 font-bold text-center py-6 italic">اضغط على تحديث للحصول على تحليل مالي من Gemini...</p>}</div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4"><h3 className="font-black text-lg px-2">أحدث فواتير المطبعة</h3><div className="space-y-3">{receipts.slice(0, 5).map(r => (<div key={r.id} className="bg-white dark:bg-slate-900 p-5 rounded-3xl border flex justify-between shadow-sm"><span className="font-black">{r.clientName}</span><span className="font-mono text-orange-600 font-black">{r.totalPrice.toLocaleString()}</span></div>))}</div></div>
        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-[3rem] p-8 text-white flex flex-col items-center justify-center space-y-4"><Layers size={48}/><h3 className="text-2xl font-black">جاهز للعمل يا عزو؟</h3><p className="font-bold opacity-80">النظام يراقب أرقامك، ركز أنت على الإبداع!</p><Link to="/invoices" className="bg-white text-orange-600 px-8 py-3 rounded-2xl font-black">فاتورة جديدة</Link></div>
      </div>
    </div>
  );
};

// --- App Root ---
const App: React.FC = () => {
  const [theme, toggleTheme] = useDarkMode();
  const location = useLocation();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => localStorage.getItem('at_auth_v3') === 'true');
  const [exchangeRate, setExchangeRate] = useState<number>(() => Number(localStorage.getItem('at_exchange_rate') || 15000));
  const [selectedReceipt, setSelectedReceipt] = useState<Receipt | null>(null);
  const [rolls, setRolls] = useState<MaterialRoll[]>([]);
  const [workReceipts, setWorkReceipts] = useState<Receipt[]>(() => JSON.parse(localStorage.getItem('at_receipts_v3') || '[]'));
  const [shopReceipts, setShopReceipts] = useState<Receipt[]>(() => JSON.parse(localStorage.getItem('at_shop_receipts_v3') || '[]'));
  const [shopTransactions, setShopTransactions] = useState<ShopTransaction[]>(() => JSON.parse(localStorage.getItem('at_shop_tx_v3') || '[]'));
  const [debts, setDebts] = useState<Debt[]>(() => JSON.parse(localStorage.getItem('at_debts_v3') || '[]'));
  const [ironStock, setIronStock] = useState<IronBarStock[]>(() => JSON.parse(localStorage.getItem('at_iron_stock') || '[]'));
  const [employees, setEmployees] = useState<Employee[]>(() => JSON.parse(localStorage.getItem('at_employees') || '[]'));

  useEffect(() => {
    localStorage.setItem('at_receipts_v3', JSON.stringify(workReceipts));
    localStorage.setItem('at_shop_receipts_v3', JSON.stringify(shopReceipts));
    localStorage.setItem('at_shop_tx_v3', JSON.stringify(shopTransactions));
    localStorage.setItem('at_debts_v3', JSON.stringify(debts));
    localStorage.setItem('at_iron_stock', JSON.stringify(ironStock));
    localStorage.setItem('at_employees', JSON.stringify(employees));
    localStorage.setItem('at_exchange_rate', exchangeRate.toString());
    localStorage.setItem('at_auth_v3', isAuthenticated.toString());
  }, [workReceipts, shopReceipts, shopTransactions, debts, ironStock, employees, exchangeRate, isAuthenticated]);

  const addTx = (amount: number, statement: string, type: TransactionType = TransactionType.EXPENSE) => {
    setShopTransactions([{ id: Date.now().toString(), type, amount, statement, date: new Date().toISOString().split('T')[0], notes: '' }, ...shopTransactions]);
  };

  const handlePayBalance = (id: string, isShop: boolean) => {
    const list = isShop ? shopReceipts : workReceipts;
    const r = list.find(x => x.id === id);
    if (!r) return;
    const updated = { ...r, paid: r.totalPrice, remaining: 0, status: 'DELIVERED' as const };
    if (isShop) setShopReceipts(shopReceipts.map(x => x.id === id ? updated : x));
    else setWorkReceipts(workReceipts.map(x => x.id === id ? updated : x));
    addTx(r.remaining, `تحصيل متبقي فاتورة (${r.id.slice(-6)})`, TransactionType.INCOME);
    alert('تم تحصيل المبلغ للصندوق!');
  };

  if (!isAuthenticated) return <LoginScreen onLogin={() => setIsAuthenticated(true)} />;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 font-cairo flex flex-col md:flex-row overflow-hidden h-screen">
      <aside className="hidden md:flex w-80 bg-white dark:bg-slate-900 border-l p-8 flex-col shrink-0 h-full overflow-y-auto no-print">
        <div className="flex items-center gap-4 mb-10 px-4"><AtakitLogo className="w-14 h-14"/><h1 className="text-2xl font-black">أتاكيت ERP</h1></div>
        <div className="mb-6 px-4 py-6 bg-slate-50 dark:bg-slate-800 rounded-3xl">
          <p className="text-[10px] font-black text-slate-400 uppercase mb-2">سعر صرف الدولار</p>
          <input type="number" value={exchangeRate} onChange={e => setExchangeRate(Number(e.target.value))} className="w-full bg-transparent font-black text-2xl text-orange-600 border-none outline-none"/>
        </div>
        <nav className="space-y-2 flex-1">
          <Link to="/" className={`flex items-center gap-4 p-4 rounded-2xl font-black ${location.pathname==='/'?'bg-orange-600 text-white':'hover:bg-slate-50'}`}><LayoutDashboard size={20}/> لوحة التحكم</Link>
          <Link to="/invoices" className={`flex items-center gap-4 p-4 rounded-2xl font-black ${location.pathname==='/invoices'?'bg-orange-600 text-white':'hover:bg-slate-50'}`}><Printer size={20}/> فواتير المطبعة</Link>
          <Link to="/shop-invoices" className={`flex items-center gap-4 p-4 rounded-2xl font-black ${location.pathname==='/shop-invoices'?'bg-emerald-600 text-white':'hover:bg-slate-50'}`}><ReceiptIcon size={20}/> فواتير المحل</Link>
          <Link to="/iron-stock" className={`flex items-center gap-4 p-4 rounded-2xl font-black ${location.pathname==='/iron-stock'?'bg-orange-600 text-white':'hover:bg-slate-50'}`}><Construction size={20}/> مستودع الحديد</Link>
          <Link to="/employees" className={`flex items-center gap-4 p-4 rounded-2xl font-black ${location.pathname==='/employees'?'bg-emerald-600 text-white':'hover:bg-slate-50'}`}><Users size={20}/> إدارة الموظفين</Link>
          <Link to="/shop-ledger" className={`flex items-center gap-4 p-4 rounded-2xl font-black ${location.pathname==='/shop-ledger'?'bg-emerald-600 text-white':'hover:bg-slate-50'}`}><ShoppingBag size={20}/> حركة الصندوق</Link>
          <Link to="/debts" className={`flex items-center gap-4 p-4 rounded-2xl font-black ${location.pathname==='/debts'?'bg-orange-600 text-white':'hover:bg-slate-50'}`}><HandCoins size={20}/> سجل الديون</Link>
        </nav>
        <button onClick={() => setIsAuthenticated(false)} className="mt-8 flex items-center gap-4 p-4 w-full bg-rose-50 text-rose-600 rounded-2xl font-black"><Lock size={18}/> قفل النظام</button>
      </aside>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-xl border-t p-3 flex justify-around items-center z-[400] pb-safe">
        <Link to="/" className={`p-4 ${location.pathname==='/'?'text-orange-600':'text-slate-400'}`}><LayoutDashboard size={24}/></Link>
        <Link to="/invoices" className={`p-4 ${location.pathname==='/invoices'?'text-orange-600':'text-slate-400'}`}><Printer size={24}/></Link>
        <Link to="/shop-ledger" className={`p-4 ${location.pathname==='/shop-ledger'?'text-emerald-600':'text-slate-400'}`}><ShoppingBag size={24}/></Link>
        <Link to="/iron-stock" className={`p-4 ${location.pathname==='/iron-stock'?'text-orange-600':'text-slate-400'}`}><Construction size={24}/></Link>
        <button onClick={() => setIsAuthenticated(false)} className="p-4 text-rose-400"><Lock size={24}/></button>
      </nav>

      <main className="flex-1 overflow-y-auto h-full relative">
        <Routes>
          <Route path="/" element={<DashboardContent printerProfit={workReceipts.reduce((a,r)=>a+r.totalNetProfit,0)} shopBalance={shopTransactions.reduce((a,t)=>a+(t.type===TransactionType.INCOME?t.amount:-t.amount),0)} rate={exchangeRate} receipts={workReceipts} transactions={shopTransactions} debts={debts} />} />
          <Route path="/invoices" element={<InvoicesManager title="فواتير المطبعة" receipts={workReceipts} rolls={[]} rate={exchangeRate} onAdd={r => { setWorkReceipts([r, ...workReceipts]); if(r.paid>0) addTx(r.paid, `دفعة من فاتورة مطبعة (${r.clientName})`, TransactionType.INCOME); }} onDelete={id => setWorkReceipts(workReceipts.filter(r => r.id !== id))} onPrint={setSelectedReceipt} onPayBalance={id => handlePayBalance(id, false)} />} />
          <Route path="/shop-invoices" element={<InvoicesManager title="فواتير المحل" isShop receipts={shopReceipts} rolls={[]} rate={exchangeRate} onAdd={r => { setShopReceipts([r, ...shopReceipts]); if(r.paid>0) addTx(r.paid, `دفعة من فاتورة محل (${r.clientName})`, TransactionType.INCOME); }} onDelete={id => setShopReceipts(shopReceipts.filter(r => r.id !== id))} onPrint={setSelectedReceipt} onPayBalance={id => handlePayBalance(id, true)} />} />
          <Route path="/shop-ledger" element={<ShopLedger transactions={shopTransactions} rate={exchangeRate} onAdd={t => setShopTransactions([t, ...shopTransactions])} onDelete={id => setShopTransactions(shopTransactions.filter(t => t.id !== id))} />} />
          <Route path="/iron-stock" element={<IronBarManager stock={ironStock} onAdd={i => { setIronStock([i, ...ironStock]); addTx(i.totalBars * i.costPerBar, `شراء حديد (${i.name}) - ${i.totalBars} قضيب`); }} onUpdate={(id, used) => setIronStock(ironStock.map(i => i.id === id ? {...i, usedBars: i.usedBars + used} : i))} onDelete={id => setIronStock(ironStock.filter(i => i.id !== id))} />} />
          <Route path="/employees" element={<EmployeeManager employees={employees} onAdd={e => setEmployees([e, ...employees])} onDelete={id => setEmployees(employees.filter(e => e.id !== id))} onUpdate={emp => setEmployees(employees.map(e => e.id === emp.id ? emp : e))} onPaySalary={emp => { addTx(emp.salary, `صرف راتب الموظف: ${emp.name}`); alert('تم صرف الراتب وخصمه من الصندوق!'); }} />} />
          <Route path="/debts" element={<DebtManager debts={debts} onAdd={d => setDebts([d, ...debts])} onDelete={id => setDebts(debts.filter(d => d.id !== id))} />} />
        </Routes>
      </main>
      {selectedReceipt && <ProfessionalInvoice receipt={selectedReceipt} onClose={() => setSelectedReceipt(null)} />}
    </div>
  );
};

export default App;
