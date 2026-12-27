import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useFinanceSummary, money } from '@/lib/money';
import { formatCurrency } from '@/utils/formatters';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Trash2, Loader2, Wallet, Plus } from 'lucide-react';
import { toast } from 'sonner';

/**
 * المصاريف: مكان واحد يكتب فيه المصروف اللي دفعه، ويشوف على طول قد إيه اتخصم
 * من فلوسه. الرقم اللي فوق هو اللي اتخصم فعلاً من فلوسك، مش تقدير.
 */

const today = () => new Date().toISOString().slice(0, 10);

const ExpensesPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { data: finance } = useFinanceSummary();
  const { data: expenses = [], isLoading } = useQuery<any[]>({
    queryKey: ['expenses'],
    queryFn: () => api.expenses.list(),
  });

  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [spentAt, setSpentAt] = useState(today());
  const [saving, setSaving] = useState(false);

  const add = async () => {
    const value = Number(amount);
    if (!value || value <= 0) { toast.error('اكتب المبلغ'); return; }
    if (!description.trim()) { toast.error('اكتب المصروف كان على إيه'); return; }
    setSaving(true);
    try {
      await api.expenses.create({ amount: value, description: description.trim(), spentAt });
      setAmount(''); setDescription(''); setSpentAt(today());
      queryClient.invalidateQueries({ queryKey: ['expenses'] });
      queryClient.invalidateQueries({ queryKey: ['finance-summary'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-daily'] });
      toast.success('اتسجل، واتخصم من فلوسك');
    } catch (e: any) {
      toast.error(e?.message || 'معرفتش أسجله');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    try {
      await api.expenses.remove(id);
      queryClient.invalidateQueries({ queryKey: ['expenses'] });
      queryClient.invalidateQueries({ queryKey: ['finance-summary'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-daily'] });
      toast.success('اتشال، ورجع لفلوسك');
    } catch (e: any) {
      toast.error(e?.message || 'معرفتش أشيله');
    }
  };

  const totalSpent = expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);

  return (
    <div dir="rtl" className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-2xl font-black">المصاريف</h2>
        <p className="text-sm text-muted-foreground mt-1">اكتب المصروف اللي دفعته، وهو بيتخصم من فلوسك على طول.</p>
      </div>

      {/* اللي اتخصم فعلاً: الرقم الكبير = مجموع التلاتة اللي تحته بالظبط */}
      <div className="admin-card p-6">
        <p className="text-sm font-bold text-muted-foreground">اللي اتخصم من فلوسك</p>
        <p className="text-4xl font-black font-mono-nums mt-2 text-end" dir="ltr">
          {formatCurrency(finance?.totalExpenses ?? 0)} <span className="text-sm font-bold text-muted-foreground">ج.م</span>
        </p>
        <p className="text-xs text-muted-foreground mt-1">التلاتة اللي تحت مجموعهم الرقم ده بالظبط، وكل سطر في اللستة جوه واحد منهم</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4 pt-4 border-t border-border/50">
          <div>
            <p className="text-xs text-muted-foreground">{money.courierShares.label} — من التسويات</p>
            <p className="text-lg font-bold font-mono-nums" dir="ltr">{formatCurrency(finance?.courierShares ?? 0)}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">{money.openingAdjustment.label} — بيتخصم</p>
            <p className="text-lg font-bold font-mono-nums" dir="ltr">{formatCurrency(finance?.openingAdjustments ?? 0)}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">{money.manualExpenses.label} — بتتخصم</p>
            <p className="text-lg font-bold font-mono-nums" dir="ltr">{formatCurrency(finance?.manualExpenses ?? 0)}</p>
          </div>
        </div>
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/50">
          <p className="text-xs font-bold text-muted-foreground">
            {(finance?.cashInHand ?? 0) < 0 ? 'عليك دلوقتي' : `${money.cashInHand.label} دلوقتي`}
          </p>
          <p className="text-sm font-black font-mono-nums" dir="ltr">{formatCurrency(Math.abs(finance?.cashInHand ?? 0))}</p>
        </div>
      </div>

      {/* إضافة مصروف: خطوة واحدة */}
      <div className="admin-card p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="text-xs font-bold text-muted-foreground block mb-1">المبلغ</label>
            <Input inputMode="decimal" placeholder="0" value={amount} onChange={e => setAmount(e.target.value)} className="font-mono-nums text-right" dir="ltr" />
          </div>
          <div>
            <label className="text-xs font-bold text-muted-foreground block mb-1">المصروف كان على إيه</label>
            <Input placeholder="بنزين، إيجار، صيانة..." value={description} onChange={e => setDescription(e.target.value)} className="text-right" />
          </div>
          <div>
            <label className="text-xs font-bold text-muted-foreground block mb-1">التاريخ</label>
            <Input type="date" value={spentAt} onChange={e => setSpentAt(e.target.value)} className="text-right" dir="ltr" />
          </div>
        </div>
        <Button onClick={add} disabled={saving} className="w-full rounded-xl gap-2 font-bold">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
          أضف المصروف
        </Button>
      </div>

      {/* كل مصروف بسطر */}
      <div className="admin-card">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border/50">
          <h3 className="text-sm font-bold flex items-center gap-2"><Wallet className="w-4 h-4 text-primary" /> كل اللي اتخصم من فلوسك</h3>
          <span className="text-xs text-muted-foreground">{expenses.length} سطر</span>
        </div>
        {isLoading ? (
          <div className="p-8 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
        ) : expenses.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted-foreground">مفيش مصاريف مسجلة لحد دلوقتي.</div>
        ) : (
          <div className="divide-y divide-border/40">
            {expenses.map(e => {
              const system = e.category !== 'manual';
              const title = e.category === 'opening' ? 'تصفير الحساب'
                : e.category === 'courier_share' ? 'حصة مندوب في تسوية'
                : e.description;
              return (
                <div key={e.id} className="flex items-center justify-between gap-4 px-6 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium flex items-center gap-2">
                      {title}
                      {system && <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-muted text-muted-foreground">من السيستم</span>}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {system ? e.description + ' — ' : ''}<span dir="ltr">{e.spentAt}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <p className="text-sm font-bold font-mono-nums" dir="ltr">{formatCurrency(Number(e.amount))}</p>
                    <span className="text-[10px] text-muted-foreground">بيتخصم</span>
                    {!system && (
                      <button onClick={() => remove(e.id)} className="text-muted-foreground hover:text-destructive transition-colors" title="امسح">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
        {expenses.length > 0 && (
          <div className="flex items-center justify-between px-6 py-3 border-t border-border/50">
            <p className="text-xs font-bold text-muted-foreground">المجموع اللي اتخصم (نفس الرقم اللي فوق)</p>
            <p className="text-sm font-black font-mono-nums" dir="ltr">{formatCurrency(totalSpent)}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExpensesPage;
