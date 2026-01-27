import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, Save, X, TrendingUp, TrendingDown, Wallet, PiggyBank, GraduationCap, Heart, Sparkles, ShieldCheck, RotateCcw, Shield, Banknote, Building } from 'lucide-react';

const STORAGE_KEY = 'financial-tracker-v5';

const defaultData = {
  incomes: [{ id: 1, name: 'Зарплата', amount: 0 }],
  expenses: [
    { id: 1, name: 'Аренда', amount: 30000, category: 'housing' },
    { id: 2, name: 'Коммуналка', amount: 5000, category: 'housing' },
    { id: 3, name: 'Продукты', amount: 20000, category: 'food' },
    { id: 4, name: 'Психолог', amount: 10000, category: 'health' },
    { id: 5, name: 'Claude Pro', amount: 10000, category: 'tools' },
    { id: 6, name: 'VPS', amount: 1500, category: 'tools' },
    { id: 7, name: 'Связь', amount: 2000, category: 'services' },
    { id: 8, name: 'Баня', amount: 4000, category: 'health' },
    { id: 9, name: 'Подписки', amount: 1000, category: 'services' },
  ],
  debts: [
    { id: 1, name: 'Кредитка Сбер', balance: 504000, monthlyPayment: 36000, rate: 3.0 },
    { id: 2, name: 'Кредитка Тинькофф', balance: 130000, monthlyPayment: 10000, rate: 0 },
    { id: 3, name: 'Рассрочка Тинькофф', balance: 78000, monthlyPayment: 6000, rate: 0 },
    { id: 4, name: 'Рассрочка Озон', balance: 52000, monthlyPayment: 6500, rate: 0 },
    { id: 5, name: 'Кредит Сбер бизнес', balance: 231000, monthlyPayment: 15000, rate: 1.9 },
  ],
  assets: [],
  jars: {
    expenses: { name: 'Текущие траты', percent: 40, color: 'orange' },
    invest: { name: 'Инвестиции', percent: 20, color: 'green' },
    safety: { name: 'Фонд имени себя', percent: 10, color: 'blue' },
    fun: { name: 'Себе', percent: 10, color: 'pink' },
    education: { name: 'Обучение', percent: 10, color: 'purple' },
    charity: { name: 'Благотворительность', percent: 10, color: 'red' },
  },
  cushion: {
    month1: { cashRub: 0, cashUsd: 0 },
    month3: { currency: 0, rubles: 0, card: 0 },
    month6: { currency: 0, rubles: 0, card: 0 },
  },
  settings: { debtStrategy: 'snowball' }
};

const cats = {
  housing: { name: 'Жильё', emoji: '🏠' }, food: { name: 'Еда', emoji: '🍽️' },
  health: { name: 'Здоровье', emoji: '💪' }, tools: { name: 'Инструменты', emoji: '🛠️' },
  services: { name: 'Сервисы', emoji: '📱' }, transport: { name: 'Транспорт', emoji: '🚗' },
  entertainment: { name: 'Развлечения', emoji: '🎮' }, other: { name: 'Прочее', emoji: '📦' },
};

const jarColors = { orange: 'from-orange-500 to-amber-500', green: 'from-green-500 to-emerald-500', blue: 'from-blue-500 to-cyan-500', pink: 'from-pink-500 to-rose-500', purple: 'from-purple-500 to-violet-500', red: 'from-red-500 to-rose-500' };

// Формы добавления с локальным стейтом
function AddIncomeForm({ onAdd, onCancel }) {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  return (
    <div className="bg-slate-700/50 rounded-xl p-4 mb-3 border border-slate-600">
      <div className="flex flex-wrap gap-2 mb-3">
        <input className="bg-slate-600 rounded-lg px-3 py-2 text-sm flex-1 min-w-32" placeholder="Название" value={name} onChange={e => setName(e.target.value)} />
        <input type="number" className="bg-slate-600 rounded-lg px-3 py-2 text-sm w-32" placeholder="Сумма/мес" value={amount} onChange={e => setAmount(e.target.value)} />
      </div>
      <div className="flex gap-2">
        <button onClick={() => onAdd({ name: name || 'Доход', amount: parseInt(amount) || 0 })} className="bg-green-600 hover:bg-green-500 px-4 py-2 rounded-lg text-sm">Добавить</button>
        <button onClick={onCancel} className="bg-slate-600 px-4 py-2 rounded-lg text-sm">Отмена</button>
      </div>
    </div>
  );
}

function AddExpenseForm({ onAdd, onCancel }) {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('other');
  return (
    <div className="bg-slate-700/50 rounded-xl p-4 mb-3 border border-slate-600">
      <div className="flex flex-wrap gap-2 mb-3">
        <input className="bg-slate-600 rounded-lg px-3 py-2 text-sm flex-1 min-w-32" placeholder="Название" value={name} onChange={e => setName(e.target.value)} />
        <input type="number" className="bg-slate-600 rounded-lg px-3 py-2 text-sm w-28" placeholder="Сумма/мес" value={amount} onChange={e => setAmount(e.target.value)} />
        <select className="bg-slate-600 rounded-lg px-3 py-2 text-sm" value={category} onChange={e => setCategory(e.target.value)}>
          {Object.entries(cats).map(([k,v]) => <option key={k} value={k}>{v.emoji} {v.name}</option>)}
        </select>
      </div>
      <div className="flex gap-2">
        <button onClick={() => onAdd({ name: name || 'Расход', amount: parseInt(amount) || 0, category })} className="bg-green-600 hover:bg-green-500 px-4 py-2 rounded-lg text-sm">Добавить</button>
        <button onClick={onCancel} className="bg-slate-600 px-4 py-2 rounded-lg text-sm">Отмена</button>
      </div>
    </div>
  );
}

function AddDebtForm({ onAdd, onCancel }) {
  const [name, setName] = useState('');
  const [balance, setBalance] = useState('');
  const [monthlyPayment, setMonthlyPayment] = useState('');
  const [rate, setRate] = useState('');
  return (
    <div className="bg-slate-700/50 rounded-xl p-4 mb-3 border border-slate-600">
      <div className="flex flex-wrap gap-2 mb-3">
        <input className="bg-slate-600 rounded-lg px-3 py-2 text-sm flex-1 min-w-32" placeholder="Название" value={name} onChange={e => setName(e.target.value)} />
        <input type="number" className="bg-slate-600 rounded-lg px-3 py-2 text-sm w-28" placeholder="Остаток" value={balance} onChange={e => setBalance(e.target.value)} />
        <input type="number" className="bg-slate-600 rounded-lg px-3 py-2 text-sm w-24" placeholder="Платёж/мес" value={monthlyPayment} onChange={e => setMonthlyPayment(e.target.value)} />
        <input type="number" step="0.1" className="bg-slate-600 rounded-lg px-3 py-2 text-sm w-20" placeholder="% мес" value={rate} onChange={e => setRate(e.target.value)} />
      </div>
      <div className="flex gap-2">
        <button onClick={() => onAdd({ name: name || 'Долг', balance: parseInt(balance) || 0, monthlyPayment: parseInt(monthlyPayment) || 0, rate: parseFloat(rate) || 0 })} className="bg-green-600 hover:bg-green-500 px-4 py-2 rounded-lg text-sm">Добавить</button>
        <button onClick={onCancel} className="bg-slate-600 px-4 py-2 rounded-lg text-sm">Отмена</button>
      </div>
    </div>
  );
}

function AddAssetForm({ onAdd, onCancel }) {
  const [name, setName] = useState('');
  const [value, setValue] = useState('');
  const [cashflow, setCashflow] = useState('');
  return (
    <div className="bg-slate-700/50 rounded-xl p-4 mb-3 border border-slate-600">
      <div className="flex flex-wrap gap-2 mb-3">
        <input className="bg-slate-600 rounded-lg px-3 py-2 text-sm flex-1 min-w-32" placeholder="Название" value={name} onChange={e => setName(e.target.value)} />
        <input type="number" className="bg-slate-600 rounded-lg px-3 py-2 text-sm w-28" placeholder="Стоимость" value={value} onChange={e => setValue(e.target.value)} />
        <input type="number" className="bg-slate-600 rounded-lg px-3 py-2 text-sm w-28" placeholder="Доход/мес" value={cashflow} onChange={e => setCashflow(e.target.value)} />
      </div>
      <div className="flex gap-2">
        <button onClick={() => onAdd({ name: name || 'Актив', value: parseInt(value) || 0, cashflow: parseInt(cashflow) || 0 })} className="bg-green-600 hover:bg-green-500 px-4 py-2 rounded-lg text-sm">Добавить</button>
        <button onClick={onCancel} className="bg-slate-600 px-4 py-2 rounded-lg text-sm">Отмена</button>
      </div>
    </div>
  );
}

// Отдельный компонент строки с локальным стейтом
function Row({ type, item, onSave, onDelete, fmt }) {
  const [edit, setEdit] = useState(false);
  const [form, setForm] = useState({});

  const start = () => { setForm({...item}); setEdit(true); };
  const cancel = () => { setEdit(false); };
  const save = () => {
    const r = {...form};
    if (r.amount !== undefined) r.amount = parseInt(r.amount) || 0;
    if (r.balance !== undefined) r.balance = parseInt(r.balance) || 0;
    if (r.monthlyPayment !== undefined) r.monthlyPayment = parseInt(r.monthlyPayment) || 0;
    if (r.rate !== undefined) r.rate = parseFloat(r.rate) || 0;
    if (r.value !== undefined) r.value = parseInt(r.value) || 0;
    if (r.cashflow !== undefined) r.cashflow = parseInt(r.cashflow) || 0;
    onSave(r);
    setEdit(false);
  };

  const bg = type === 'debt' ? 'bg-red-900/20 border border-red-500/20' : 'bg-slate-700/30';

  if (edit) {
    return (
      <div className={`flex items-center gap-2 py-3 px-4 rounded-xl mb-2 ${bg}`}>
        <div className="flex-1 flex flex-wrap gap-2">
          <input className="bg-slate-600 rounded px-2 py-1 text-sm flex-1 min-w-24" value={form.name||''} onChange={e => setForm({...form, name: e.target.value})} placeholder="Название" />
          {type === 'income' && <input type="number" className="bg-slate-600 rounded px-2 py-1 text-sm w-28" value={form.amount||''} onChange={e => setForm({...form, amount: e.target.value})} placeholder="Сумма" />}
          {type === 'expense' && <input type="number" className="bg-slate-600 rounded px-2 py-1 text-sm w-28" value={form.amount||''} onChange={e => setForm({...form, amount: e.target.value})} placeholder="Сумма" />}
          {type === 'debt' && <>
            <input type="number" className="bg-slate-600 rounded px-2 py-1 text-sm w-28" value={form.balance||''} onChange={e => setForm({...form, balance: e.target.value})} placeholder="Остаток" />
            <input type="number" className="bg-slate-600 rounded px-2 py-1 text-sm w-24" value={form.monthlyPayment||''} onChange={e => setForm({...form, monthlyPayment: e.target.value})} placeholder="Платёж" />
            <input type="number" step="0.1" className="bg-slate-600 rounded px-2 py-1 text-sm w-16" value={form.rate||''} onChange={e => setForm({...form, rate: e.target.value})} placeholder="%" />
          </>}
          {type === 'asset' && <>
            <input type="number" className="bg-slate-600 rounded px-2 py-1 text-sm w-28" value={form.value||''} onChange={e => setForm({...form, value: e.target.value})} placeholder="Стоимость" />
            <input type="number" className="bg-slate-600 rounded px-2 py-1 text-sm w-24" value={form.cashflow||''} onChange={e => setForm({...form, cashflow: e.target.value})} placeholder="Доход/мес" />
          </>}
        </div>
        <button onClick={save} className="p-2 text-green-400"><Save className="w-4 h-4" /></button>
        <button onClick={cancel} className="p-2 text-slate-400"><X className="w-4 h-4" /></button>
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-3 py-3 px-4 rounded-xl mb-2 ${bg}`}>
      <div className="flex-1">
        <div className="flex items-center gap-2">
          {item.category && <span>{cats[item.category]?.emoji}</span>}
          <span className="font-medium">{item.name}</span>
          {item.rate > 0 && <span className="text-xs text-orange-400 bg-orange-400/20 px-2 py-0.5 rounded-full">{item.rate}%</span>}
        </div>
        {item.balance !== undefined && <div className="text-sm text-slate-400">Остаток: {fmt(item.balance)}</div>}
        {item.cashflow > 0 && <div className="text-sm text-green-400">+{fmt(item.cashflow)}/мес</div>}
      </div>
      <div className="text-right">
        <span className={`font-bold text-lg ${type === 'income' || type === 'asset' ? 'text-green-400' : type === 'debt' ? 'text-red-400' : 'text-white'}`}>
          {type === 'income' ? '+' : type === 'expense' || type === 'debt' ? '-' : ''}{fmt(item.amount || item.monthlyPayment || item.value)}
        </span>
        <span className="text-slate-500 text-sm block">/мес</span>
      </div>
      <button onClick={start} className="p-2 text-slate-400 hover:text-white"><Edit2 className="w-4 h-4" /></button>
      <button onClick={() => onDelete(item.id)} className="p-2 text-slate-400 hover:text-red-400"><Trash2 className="w-4 h-4" /></button>
    </div>
  );
}

export default function App() {
  const [data, setData] = useState(defaultData);
  const [tab, setTab] = useState('overview');
  const [add, setAdd] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const r = await window.storage.get(STORAGE_KEY);
        if (r?.value) setData({...defaultData, ...JSON.parse(r.value)});
      } catch(e) {}
      setLoading(false);
    })();
  }, []);

  useEffect(() => {
    if (!loading) window.storage.set(STORAGE_KEY, JSON.stringify(data)).catch(() => {});
  }, [data, loading]);

  const fmt = n => (n||0).toLocaleString('ru-RU') + ' ₽';
  const pct = n => (n||0).toFixed(0) + '%';

  const totInc = data.incomes.reduce((s,i) => s + (i.amount||0), 0);
  const totExp = data.expenses.reduce((s,e) => s + (e.amount||0), 0);
  const totDebtPay = data.debts.reduce((s,d) => s + (d.monthlyPayment||0), 0);
  const totDebtBal = data.debts.reduce((s,d) => s + (d.balance||0), 0);
  const totAssets = data.assets.reduce((s,a) => s + (a.value||0), 0);
  const required = totExp + totDebtPay;
  const cashflow = totInc - required;

  const c1 = (data.cushion.month1.cashRub||0) + (data.cushion.month1.cashUsd||0);
  const c3 = (data.cushion.month3.currency||0) + (data.cushion.month3.rubles||0) + (data.cushion.month3.card||0);
  const c6 = (data.cushion.month6.currency||0) + (data.cushion.month6.rubles||0) + (data.cushion.month6.card||0);
  const totCush = c1 + c3 + c6;
  const cushTarget = required * 6;

  const addIncome = (item) => { setData(d => ({...d, incomes: [...d.incomes, {id: Date.now(), ...item}]})); setAdd(null); };
  const addExpense = (item) => { setData(d => ({...d, expenses: [...d.expenses, {id: Date.now(), ...item}]})); setAdd(null); };
  const addDebt = (item) => { setData(d => ({...d, debts: [...d.debts, {id: Date.now(), ...item}]})); setAdd(null); };
  const addAsset = (item) => { setData(d => ({...d, assets: [...d.assets, {id: Date.now(), ...item}]})); setAdd(null); };

  const del = (type, id) => {
    if (type === 'income') setData(d => ({...d, incomes: d.incomes.filter(i => i.id !== id)}));
    if (type === 'expense') setData(d => ({...d, expenses: d.expenses.filter(e => e.id !== id)}));
    if (type === 'debt') setData(d => ({...d, debts: d.debts.filter(x => x.id !== id)}));
    if (type === 'asset') setData(d => ({...d, assets: d.assets.filter(a => a.id !== id)}));
  };

  const upd = (type, item) => {
    if (type === 'income') setData(d => ({...d, incomes: d.incomes.map(i => i.id === item.id ? item : i)}));
    if (type === 'expense') setData(d => ({...d, expenses: d.expenses.map(e => e.id === item.id ? item : e)}));
    if (type === 'debt') setData(d => ({...d, debts: d.debts.map(x => x.id === item.id ? item : x)}));
    if (type === 'asset') setData(d => ({...d, assets: d.assets.map(a => a.id === item.id ? item : a)}));
  };

  const updCush = (lvl, fld, val) => setData(d => ({...d, cushion: {...d.cushion, [lvl]: {...d.cushion[lvl], [fld]: parseInt(val)||0}}}));

  const sortedDebts = [...data.debts].sort((a,b) => data.settings.debtStrategy === 'snowball' ? a.balance - b.balance : b.rate - a.rate);

  if (loading) return <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">Загрузка...</div>;

  const Header = ({title, icon: I, color, onAdd, n}) => (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center`}><I className="w-5 h-5 text-white" /></div>
        <div><h3 className="font-bold text-lg">{title}</h3>{n !== undefined && <span className="text-slate-500 text-sm">{n} записей</span>}</div>
      </div>
      <button onClick={onAdd} className="flex items-center gap-1 bg-slate-700 hover:bg-slate-600 px-3 py-2 rounded-lg text-sm"><Plus className="w-4 h-4" /> Добавить</button>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      <div className="max-w-6xl mx-auto p-4 md:p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">Финансовый трекер</h1>
            <p className="text-slate-500 text-sm">Cashflow + Распределение дохода</p>
          </div>
          <button onClick={() => confirm('Сбросить?') && setData(defaultData)} className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg"><RotateCcw className="w-5 h-5" /></button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <div className="bg-slate-800/50 rounded-2xl p-4 border border-slate-700"><p className="text-slate-400 text-sm">Доход</p><p className="text-2xl font-bold text-green-400">{fmt(totInc)}</p></div>
          <div className="bg-slate-800/50 rounded-2xl p-4 border border-slate-700"><p className="text-slate-400 text-sm">Обязательные</p><p className="text-2xl font-bold text-red-400">{fmt(required)}</p></div>
          <div className="bg-slate-800/50 rounded-2xl p-4 border border-slate-700"><p className="text-slate-400 text-sm">Свободно</p><p className={`text-2xl font-bold ${cashflow >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>{cashflow >= 0 ? '+' : ''}{fmt(cashflow)}</p></div>
          <div className="bg-slate-800/50 rounded-2xl p-4 border border-slate-700"><p className="text-slate-400 text-sm">Подушка</p><p className="text-2xl font-bold text-blue-400">{fmt(totCush)}</p></div>
        </div>

        <div className="bg-slate-800/50 rounded-2xl p-4 border border-slate-700 mb-6">
          <div className="flex justify-between text-sm mb-2"><span className="text-slate-400">Распределение</span><span>{fmt(totInc)}</span></div>
          <div className="h-6 bg-slate-700 rounded-full overflow-hidden flex">
            {totInc > 0 && <>
              <div className="h-full bg-orange-500 text-xs flex items-center justify-center" style={{width: `${(totExp/totInc)*100}%`}}>{totExp > 0 && pct((totExp/totInc)*100)}</div>
              <div className="h-full bg-red-500 text-xs flex items-center justify-center" style={{width: `${(totDebtPay/totInc)*100}%`}}>{totDebtPay > 0 && pct((totDebtPay/totInc)*100)}</div>
              {cashflow > 0 && <div className="h-full bg-green-500 text-xs flex items-center justify-center" style={{width: `${(cashflow/totInc)*100}%`}}>{pct((cashflow/totInc)*100)}</div>}
            </>}
          </div>
          <div className="flex gap-4 mt-2 text-xs">
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-orange-500"></span> Расходы</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-red-500"></span> Долги</span>
            <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-green-500"></span> Свободно</span>
          </div>
        </div>

        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {[{id:'overview',l:'📊 Обзор'},{id:'income',l:'💰 Доходы'},{id:'expenses',l:'💸 Расходы'},{id:'debts',l:'💳 Долги'},{id:'cushion',l:'🛡️ Подушка'},{id:'assets',l:'📈 Активы'},{id:'jars',l:'🏺 Горшки'}].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} className={`px-4 py-2 rounded-xl font-medium whitespace-nowrap ${tab === t.id ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}>{t.l}</button>
          ))}
        </div>

        {tab === 'overview' && (
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-slate-800/50 rounded-2xl p-5 border border-slate-700">
              <h3 className="font-bold mb-4">📋 Сводка</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between py-2 border-b border-slate-700"><span className="text-slate-400">Доход</span><span className="text-green-400">{fmt(totInc)}/мес</span></div>
                <div className="flex justify-between py-2 border-b border-slate-700"><span className="text-slate-400">Расходы</span><span>{fmt(totExp)}/мес</span></div>
                <div className="flex justify-between py-2 border-b border-slate-700"><span className="text-slate-400">Платежи долгов</span><span className="text-red-400">{fmt(totDebtPay)}/мес</span></div>
                <div className="flex justify-between py-2 border-b border-slate-700"><span className="text-slate-400">Всего долгов</span><span className="text-red-400">{fmt(totDebtBal)}</span></div>
                <div className="flex justify-between py-2"><span className="text-slate-400">Подушка</span><span className="text-blue-400">{fmt(totCush)} ({required > 0 ? (totCush/required).toFixed(1) : 0} мес)</span></div>
              </div>
            </div>
            <div className="space-y-4">
              {data.debts.length > 0 && (
                <div className="bg-red-900/20 rounded-2xl p-5 border border-red-500/30">
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="font-bold text-red-400">🎯 Приоритет</h3>
                    <select value={data.settings.debtStrategy} onChange={e => setData(d => ({...d, settings: {...d.settings, debtStrategy: e.target.value}}))} className="bg-slate-700 rounded px-2 py-1 text-sm">
                      <option value="snowball">Снежный ком</option>
                      <option value="avalanche">Лавина</option>
                    </select>
                  </div>
                  {sortedDebts.slice(0,3).map((d,i) => (
                    <div key={d.id} className="flex items-center gap-3 py-1 text-sm"><span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs ${i===0?'bg-red-500':'bg-slate-600'}`}>{i+1}</span><span className="flex-1">{d.name}</span><span className="text-red-400">{fmt(d.balance)}</span></div>
                  ))}
                </div>
              )}
              <div className="bg-slate-800/50 rounded-2xl p-5 border border-slate-700">
                <h3 className="font-bold mb-3">📈 Метрики</h3>
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-slate-700/50 rounded-lg p-3"><p className="text-slate-400 text-xs">Долговая нагрузка</p><p className="text-lg font-bold text-yellow-400">{totInc > 0 ? pct((totDebtPay/totInc)*100) : '—'}</p></div>
                  <div className="bg-slate-700/50 rounded-lg p-3"><p className="text-slate-400 text-xs">Норма сбережений</p><p className={`text-lg font-bold ${cashflow > 0 ? 'text-green-400' : 'text-red-400'}`}>{totInc > 0 ? pct((cashflow/totInc)*100) : '—'}</p></div>
                  <div className="bg-slate-700/50 rounded-lg p-3"><p className="text-slate-400 text-xs">Подушка покрывает</p><p className="text-lg font-bold text-blue-400">{required > 0 ? `${(totCush/required).toFixed(1)} мес` : '—'}</p></div>
                  <div className="bg-slate-700/50 rounded-lg p-3"><p className="text-slate-400 text-xs">До 6 мес подушки</p><p className="text-lg font-bold text-purple-400">{fmt(Math.max(0, cushTarget - totCush))}</p></div>
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'income' && (
          <div className="bg-slate-800/50 rounded-2xl p-5 border border-slate-700">
            <Header title="Доходы" icon={TrendingUp} color="bg-green-500" onAdd={() => setAdd('income')} n={data.incomes.length} />
            {add === 'income' && <AddIncomeForm onAdd={addIncome} onCancel={() => setAdd(null)} />}
            {data.incomes.map(i => <Row key={i.id} type="income" item={i} onSave={u => upd('income', u)} onDelete={id => del('income', id)} fmt={fmt} />)}
            <div className="mt-4 pt-4 border-t border-slate-700 flex justify-between"><span className="font-bold">Итого:</span><span className="text-2xl font-bold text-green-400">+{fmt(totInc)}/мес</span></div>
          </div>
        )}

        {tab === 'expenses' && (
          <div className="bg-slate-800/50 rounded-2xl p-5 border border-slate-700">
            <Header title="Расходы" icon={TrendingDown} color="bg-orange-500" onAdd={() => setAdd('expense')} n={data.expenses.length} />
            {add === 'expense' && <AddExpenseForm onAdd={addExpense} onCancel={() => setAdd(null)} />}
            {Object.entries(cats).map(([k,c]) => {
              const items = data.expenses.filter(e => e.category === k);
              if (!items.length) return null;
              return <div key={k} className="mb-3">
                <div className="text-sm text-slate-400 mb-2">{c.emoji} {c.name} — {fmt(items.reduce((s,e) => s + (e.amount||0), 0))}</div>
                {items.map(i => <Row key={i.id} type="expense" item={i} onSave={u => upd('expense', u)} onDelete={id => del('expense', id)} fmt={fmt} />)}
              </div>;
            })}
            <div className="mt-4 pt-4 border-t border-slate-700 flex justify-between"><span className="font-bold">Итого:</span><span className="text-2xl font-bold text-orange-400">-{fmt(totExp)}/мес</span></div>
          </div>
        )}

        {tab === 'debts' && (
          <div className="bg-slate-800/50 rounded-2xl p-5 border border-red-500/30">
            <Header title="Долги" icon={Wallet} color="bg-red-500" onAdd={() => setAdd('debt')} n={data.debts.length} />
            {add === 'debt' && <AddDebtForm onAdd={addDebt} onCancel={() => setAdd(null)} />}
            {data.debts.length === 0 ? <div className="text-center py-8 text-slate-500">🎉 Долгов нет!</div> : data.debts.map(i => <Row key={i.id} type="debt" item={i} onSave={u => upd('debt', u)} onDelete={id => del('debt', id)} fmt={fmt} />)}
            {data.debts.length > 0 && <div className="mt-4 pt-4 border-t border-red-500/30"><div className="flex justify-between"><span className="font-bold">Всего:</span><span className="text-2xl font-bold text-red-400">{fmt(totDebtBal)}</span></div><div className="flex justify-between text-slate-400 text-sm"><span>Платежи:</span><span>-{fmt(totDebtPay)}/мес</span></div></div>}
          </div>
        )}

        {tab === 'cushion' && (
          <div className="space-y-6">
            <div className="bg-blue-900/20 rounded-2xl p-5 border border-blue-500/30">
              <div className="flex justify-between items-start mb-4">
                <div><h3 className="font-bold text-blue-400">🛡️ Подушка безопасности</h3><p className="text-slate-400 text-sm">Цель: 6 мес = {fmt(cushTarget)}</p></div>
                <div className="text-right"><p className="text-3xl font-bold text-blue-400">{fmt(totCush)}</p><p className="text-slate-400 text-sm">{cushTarget > 0 ? pct((totCush/cushTarget)*100) : '0%'}</p></div>
              </div>
              <div className="h-4 bg-slate-700 rounded-full overflow-hidden"><div className="h-full bg-gradient-to-r from-blue-500 to-cyan-500" style={{width: `${Math.min(100, cushTarget > 0 ? (totCush/cushTarget)*100 : 0)}%`}} /></div>
            </div>

            <div className="bg-slate-800/50 rounded-2xl p-5 border border-slate-700">
              <div className="flex items-center gap-3 mb-4"><div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center"><Banknote className="w-5 h-5 text-white" /></div><div className="flex-1"><h4 className="font-bold">1️⃣ Неприкосновенный запас (1 мес)</h4><p className="text-slate-400 text-sm">Наличные дома • Цель: {fmt(required)}</p></div><span className={`text-xl font-bold ${c1 >= required ? 'text-green-400' : 'text-amber-400'}`}>{fmt(c1)}</span></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-xs text-slate-400">₽ дома</label><input type="number" className="w-full bg-slate-700 rounded-lg px-3 py-2 mt-1" value={data.cushion.month1.cashRub||''} onChange={e => updCush('month1', 'cashRub', e.target.value)} /></div>
                <div><label className="text-xs text-slate-400">$ (в ₽)</label><input type="number" className="w-full bg-slate-700 rounded-lg px-3 py-2 mt-1" value={data.cushion.month1.cashUsd||''} onChange={e => updCush('month1', 'cashUsd', e.target.value)} /></div>
              </div>
            </div>

            <div className="bg-slate-800/50 rounded-2xl p-5 border border-slate-700">
              <div className="flex items-center gap-3 mb-4"><div className="w-10 h-10 rounded-xl bg-blue-500 flex items-center justify-center"><Shield className="w-5 h-5 text-white" /></div><div className="flex-1"><h4 className="font-bold">2️⃣ Финансовый резерв (+2 мес)</h4><p className="text-slate-400 text-sm">1/3 валюта • 1/3 рубли • 1/3 карта</p></div><span className={`text-xl font-bold ${c3 >= required*2 ? 'text-green-400' : 'text-blue-400'}`}>{fmt(c3)}</span></div>
              <div className="grid grid-cols-3 gap-3">
                <div><label className="text-xs text-slate-400">Валюта</label><input type="number" className="w-full bg-slate-700 rounded-lg px-3 py-2 mt-1" value={data.cushion.month3.currency||''} onChange={e => updCush('month3', 'currency', e.target.value)} /></div>
                <div><label className="text-xs text-slate-400">Рубли</label><input type="number" className="w-full bg-slate-700 rounded-lg px-3 py-2 mt-1" value={data.cushion.month3.rubles||''} onChange={e => updCush('month3', 'rubles', e.target.value)} /></div>
                <div><label className="text-xs text-slate-400">Карта</label><input type="number" className="w-full bg-slate-700 rounded-lg px-3 py-2 mt-1" value={data.cushion.month3.card||''} onChange={e => updCush('month3', 'card', e.target.value)} /></div>
              </div>
            </div>

            <div className="bg-slate-800/50 rounded-2xl p-5 border border-slate-700">
              <div className="flex items-center gap-3 mb-4"><div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center"><Building className="w-5 h-5 text-white" /></div><div className="flex-1"><h4 className="font-bold">3️⃣ Финансовая защита (+3 мес)</h4><p className="text-slate-400 text-sm">1/3 валюта • 1/3 рубли • 1/3 карта</p></div><span className={`text-xl font-bold ${c6 >= required*3 ? 'text-green-400' : 'text-emerald-400'}`}>{fmt(c6)}</span></div>
              <div className="grid grid-cols-3 gap-3">
                <div><label className="text-xs text-slate-400">Валюта</label><input type="number" className="w-full bg-slate-700 rounded-lg px-3 py-2 mt-1" value={data.cushion.month6.currency||''} onChange={e => updCush('month6', 'currency', e.target.value)} /></div>
                <div><label className="text-xs text-slate-400">Рубли</label><input type="number" className="w-full bg-slate-700 rounded-lg px-3 py-2 mt-1" value={data.cushion.month6.rubles||''} onChange={e => updCush('month6', 'rubles', e.target.value)} /></div>
                <div><label className="text-xs text-slate-400">Карта</label><input type="number" className="w-full bg-slate-700 rounded-lg px-3 py-2 mt-1" value={data.cushion.month6.card||''} onChange={e => updCush('month6', 'card', e.target.value)} /></div>
              </div>
            </div>
          </div>
        )}

        {tab === 'assets' && (
          <div className="bg-slate-800/50 rounded-2xl p-5 border border-green-500/30">
            <Header title="Активы" icon={PiggyBank} color="bg-emerald-500" onAdd={() => setAdd('asset')} n={data.assets.length} />
            {add === 'asset' && <AddAssetForm onAdd={addAsset} onCancel={() => setAdd(null)} />}
            {data.assets.length === 0 ? <div className="text-center py-8 text-slate-500">🌱 Пока нет активов</div> : data.assets.map(i => <Row key={i.id} type="asset" item={i} onSave={u => upd('asset', u)} onDelete={id => del('asset', id)} fmt={fmt} />)}
            {data.assets.length > 0 && <div className="mt-4 pt-4 border-t border-green-500/30 flex justify-between"><span className="font-bold">Всего:</span><span className="text-2xl font-bold text-green-400">{fmt(totAssets)}</span></div>}
          </div>
        )}

        {tab === 'jars' && (
          <div className="bg-slate-800/50 rounded-2xl p-5 border border-slate-700">
            <h3 className="font-bold mb-2">🏺 Система горшков</h3>
            <p className="text-slate-400 text-sm mb-4">При доходе {fmt(totInc)}</p>
            {totDebtBal > 0 && <div className="bg-yellow-900/30 border border-yellow-500/30 rounded-xl p-4 mb-4 text-yellow-400 text-sm">⚠️ Пока есть долги, лучше направлять свободные средства на их погашение</div>}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Object.entries(data.jars).map(([k, j]) => (
                <div key={k} className="bg-slate-700/30 rounded-xl p-4 border border-slate-600">
                  <div className="flex items-center gap-3 mb-2">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${jarColors[j.color]} flex items-center justify-center text-white text-lg`}>
                      {k === 'expenses' && '💸'}{k === 'invest' && '📈'}{k === 'safety' && '🛡️'}{k === 'fun' && '✨'}{k === 'education' && '📚'}{k === 'charity' && '❤️'}
                    </div>
                    <div><p className="font-medium">{j.name}</p><p className="text-slate-400 text-sm">{j.percent}% = {fmt(Math.round(totInc * j.percent / 100))}/мес</p></div>
                  </div>
                  <input type="range" min="0" max="50" value={j.percent} onChange={e => setData(d => ({...d, jars: {...d.jars, [k]: {...j, percent: parseInt(e.target.value)}}}))} className="w-full" />
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t border-slate-700 flex justify-between">
              <span>Сумма %:</span>
              <span className={Object.values(data.jars).reduce((s,j) => s + j.percent, 0) === 100 ? 'text-green-400' : 'text-yellow-400'}>{Object.values(data.jars).reduce((s,j) => s + j.percent, 0)}%</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
