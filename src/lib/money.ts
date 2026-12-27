import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

/**
 * One place for every money number and the words that describe it.
 *
 * The numbers all come from the finance_summary view, so the dashboard, the
 * reports page, the settlements hub and the courier and merchant screens can
 * never disagree with each other. The words live here too, in the plain
 * Egyptian Arabic Omar speaks: short, everyday, and the same on every screen
 * for the same figure. Each figure carries one line saying exactly what it is.
 */

export type FinanceSummary = {
  deliveryFees: number;
  returnFees: number;
  feesEarned: number;
  otherIncome: number;
  manualExpenses: number;
  courierShares: number;
  totalExpenses: number;
  netProfit: number;
  cashCollected: number;
  paidOut: number;
  cashInHand: number;
  custodyOutstanding: number;
  merchantPayable: number;
  merchantEarnings: number;
  merchantPaid: number;
  merchantCount: number;
  openingAdjustments: number;
};

export const SINCE_START = 'من أول ما بدأت';

/**
 * مفيش رقم فلوس بيتطبع بإشارة سالب. لو الرقم سالب بنقوله بالكلام:
 * «المتاجر عليهم 155» بدل 155-، و«عليك» بدل سالب في فلوسك.
 */
export function moneyLabel(value: number, positive: string, negative: string) {
  const v = Number(value) || 0;
  return { label: v < 0 ? negative : positive, amount: Math.abs(v), isNegative: v < 0 };
}

export const money = {
  // ---- اللي دخل
  feesEarned: {
    label: 'فلوس الشحن اللي دخلت',
    note: `رسوم الشحن على كل شحنة اتسلمت أو اترجعت، ${SINCE_START}`,
  },
  deliveryFees: {
    label: 'رسوم الشحنات اللي اتسلمت',
    note: 'رسوم الشحن على الشحنات اللي وصلت للعميل',
  },
  returnFees: {
    label: 'رسوم الشحنات اللي اترجعت',
    note: 'رسوم الشحن على الشحنات اللي رجعت للتاجر',
  },
  otherIncome: {
    label: 'أي دخل تاني',
    note: 'مفيش دخل تاني مسجل لحد دلوقتي',
  },

  // ---- اللي اتصرف
  totalExpenses: {
    label: 'اللي اتصرف',
    note: `حصص المناديب + المصروفات اللي انت كتبتها + تصفير الحساب، ${SINCE_START}`,
  },
  courierShares: {
    label: 'حصص المناديب',
    note: 'نصيب المندوب من الفلوس اللي حصّلها، بتتسجل لوحدها مع كل تسوية',
  },
  manualExpenses: {
    label: 'مصروفات كتبتها بنفسك',
    note: 'بتتخصم من فلوسك: أي مصروف بتضيفه بيقلل الرقم اللي فوق بمقداره',
  },
  openingAdjustment: {
    label: 'تصفير الحساب',
    note: 'الفلوس اللي كانت في إيدك يوم ما صفّرنا الحساب، عشان تبدأ تحسب من هنا',
  },

  // ---- النتيجة
  netProfit: {
    label: 'فلوسك',
    note: 'فلوس الشحن اللي دخلت ناقص حصص المناديب ناقص المصروفات اللي كتبتها',
    noteNeg: 'المصروفات والتصفير أكتر من فلوس الشحن اللي دخلت، فالفرق عليك',
  },
  cashInHand: {
    label: 'فلوسك',
    note: 'فلوس الشحن اللي دخلت ناقص حصص المناديب ناقص المصروفات اللي كتبتها',
    noteNeg: 'المصروفات والتصفير أكتر من فلوس الشحن اللي دخلت، فالفرق عليك',
  },

  // ---- الكاش
  cashCollected: {
    label: 'اللي خدته من العملاء',
    note: 'كاش الشحنات اللي الدفع عند الاستلام واتحصل',
  },
  paidOut: {
    label: 'اللي دفعته للمناديب والتجار',
    note: 'كل التسويات اللي اتعملت',
  },
  custodyOutstanding: {
    label: 'فلوس لسه مع المناديب',
    note: 'حصّلوا فلوس من العملاء ولسه ما ورّدوهاش',
    noteNeg: 'دفعت للمناديب أكتر من اللي حصّلوه، والفرق ليك عندهم',
  },

  // ---- التجار
  merchantPayable: {
    label: 'فلوس لسه للتجار',
    note: 'اللي ليهم على شحناتهم ناقص اللي اتدفع لهم فعلاً — كل تاجر ورقمه على شاشة المتاجر',
    noteNeg: 'دفعت للمتاجر أكتر من اللي ليهم، والفرق ليك عندهم — كل تاجر ورقمه على شاشة المتاجر',
  },
  merchantEarnings: {
    label: 'فلوس التجار',
    note: `اللي المفروض للمتاجر على الشحنات اللي اتسلمت، ${SINCE_START}`,
  },
  merchantPaid: {
    label: 'اللي اتدفع للتجار',
    note: 'كل التسويات اللي اتعملت مع المتاجر',
  },
  merchantCount: {
    label: 'عدد التجار',
    note: 'التجار المسجلين في السيستم',
  },

  // ---- الشغل كله
  totalVolume: {
    label: 'قيمة الشغل كله',
    note: `فلوس الشحن + فلوس التجار، يعني كل اللي عدّى في الشركة، ${SINCE_START}`,
  },

  // ---- الشحنات
  shipmentsTotal: { label: 'إجمالي الشحنات', note: 'كل الشحنات المسجلة في السيستم' },
  shipmentsDelivered: { label: 'اتسلمت', note: 'شحنات وصلت للعميل' },
  shipmentsReturned: { label: 'اترجعت', note: 'شحنات رجعت للتاجر' },
  shipmentsInTransit: { label: 'في الطريق', note: 'مع المناديب، لسه ما اتسلمتش' },
  shipmentsCancelled: { label: 'اتلغت', note: 'شحنات اتلغت قبل التسليم' },

  // ---- التسويات
  courierShareThisSettlement: {
    label: 'حصة المندوب',
    note: 'بيخصمها من الفلوس قبل ما يورد، وبتتسجل مصروف',
  },
  merchantNetThisSettlement: {
    label: 'اللي هياخده التاجر',
    note: 'سعر الشحنات اللي اتسلمت ناقص رسوم الشحن، ورسوم المرتجع عليه',
  },
} as const;

export function useFinanceSummary() {
  return useQuery<FinanceSummary>({
    queryKey: ['finance-summary'],
    queryFn: () => api.finance.summary(),
    staleTime: 30_000,
  });
}

export type DashboardDaily = {
  shipmentsToday: number;
  outForDelivery: number;
  deliveredToday: number;
  collectedToday: number;
  custodyOutstanding: number;
  merchantPayable: number;
  profitThisMonth: number;
  cashInHand: number;
};

export const daily = {
  shipmentsToday: { label: 'شحنات النهارده', note: 'الشحنات اللي اتسجلت النهارده' },
  outForDelivery: { label: 'في الطريق', note: 'شحنات مع المندوب دلوقتي، لسه ما اتسلمتش' },
  deliveredToday: { label: 'اتسلمت النهارده', note: 'شحنات وصلت للعميل النهارده' },
  collectedToday: { label: 'فلوس اتحصّلت النهارده', note: 'كاش الشحنات اللي اتسلمت النهارده والدفع عند الاستلام' },
  custodyOutstanding: { label: 'فلوس لسه مع المناديب', note: 'حصّلوا فلوس من العملاء ولسه ما ورّدوهاش', noteNeg: 'دفعت للمناديب أكتر من اللي حصّلوه، والفرق ليك عندهم' },
  merchantPayable: { label: 'فلوس لسه للتجار', note: 'مستحقة للتجار ولسه ما اتدفعتش', noteNeg: 'دفعت للمتاجر أكتر من اللي ليهم، والفرق ليك عندهم — كل تاجر ورقمه على شاشة المتاجر' },
  profitThisMonth: { label: 'فلوسك الشهر ده', note: 'فلوس الشحن اللي دخلت الشهر ده ناقص حصص المناديب ومصروفات الشهر ده', noteNeg: 'مصروفات الشهر أكتر من فلوس شحن الشهر، فالفرق عليك الشهر ده' },
  cashInHand: { label: 'فلوسك', note: 'فلوس الشحن اللي دخلت ناقص حصص المناديب ناقص المصروفات اللي كتبتها' },
} as const;

export function useDashboardDaily() {
  return useQuery<DashboardDaily>({
    queryKey: ['dashboard-daily'],
    queryFn: () => api.finance.daily(),
    staleTime: 30_000,
  });
}
