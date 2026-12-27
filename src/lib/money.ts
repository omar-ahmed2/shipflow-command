import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

/**
 * One place for every money number and the words that describe it.
 *
 * The numbers all come from the finance_summary view, so the dashboard, the
 * reports page, the settlements hub and the courier and merchant screens can
 * never disagree with each other. The words live here too: the same figure is
 * called the same thing on every screen, and every label says what it counts
 * and over what period.
 */

export type FinanceSummary = {
  deliveryFees: number;
  returnFees: number;
  feesEarned: number;
  manualExpenses: number;
  courierShares: number;
  totalExpenses: number;
  netProfit: number;
  cashCollected: number;
  paidOut: number;
  cashInHand: number;
  custodyOutstanding: number;
  merchantPayable: number;
};

export const SINCE_START = 'من بداية التشغيل';

export const money = {
  feesEarned: {
    label: 'رسوم الشحن المحصلة',
    note: `رسوم كل شحنة مسلمة أو مرتجعة، ${SINCE_START}`,
  },
  deliveryFees: {
    label: 'رسوم الشحنات المسلمة',
    note: `رسوم الشحن على الشحنات التي سُلمت فقط، ${SINCE_START}`,
  },
  returnFees: {
    label: 'رسوم الشحنات المرتجعة',
    note: `رسوم الشحن المستحقة على المرتجعات، ${SINCE_START}`,
  },
  courierShares: {
    label: 'حصص المناديب',
    note: 'نصيب المندوب من النقد الذي حصّله، يُسجل تلقائياً مع كل تسوية',
  },
  manualExpenses: {
    label: 'مصروفات مسجلة',
    note: `المصروفات التي تُدخلها بنفسك في صفحة المصروفات، ${SINCE_START}`,
  },
  totalExpenses: {
    label: 'إجمالي المصروفات',
    note: `حصص المناديب + المصروفات المسجلة، ${SINCE_START}`,
  },
  netProfit: {
    label: 'صافي الربح',
    note: `رسوم الشحن المحصلة − إجمالي المصروفات، ${SINCE_START}`,
  },
  cashInHand: {
    label: 'النقد المتاح',
    note: `المحصّل من العملاء − المسدد للمناديب والمتاجر، ${SINCE_START}`,
  },
  cashCollected: {
    label: 'المحصّل من العملاء',
    note: 'نقد الشحنات الدفع عند الاستلام التي استُلم مبلغها',
  },
  paidOut: {
    label: 'المسدد للمناديب والمتاجر',
    note: `إجمالي التسويات المنفذة، ${SINCE_START}`,
  },
  custodyOutstanding: {
    label: 'نقد مع المناديب',
    note: 'مبالغ حصّلها المندوب ولم تُسوَّ بعد',
  },
  merchantPayable: {
    label: 'مستحقات المتاجر',
    note: 'مستحق للمتاجر ولم يُسدد بعد',
  },
  courierShareThisSettlement: {
    label: 'حصة المندوب',
    note: 'يخصمها المندوب من النقد قبل التسليم، وتُسجل مصروفاً',
  },
  merchantNetThisSettlement: {
    label: 'صافي المستحق للمتجر',
    note: 'سعر الشحنات المسلمة − رسوم الشحن، ناقص رسوم المرتجعات',
  },
} as const;

export function useFinanceSummary() {
  return useQuery<FinanceSummary>({
    queryKey: ['finance-summary'],
    queryFn: () => api.finance.summary(),
    staleTime: 30_000,
  });
}
