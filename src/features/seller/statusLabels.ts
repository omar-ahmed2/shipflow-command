/** تسميات حالات الشحنة وألوانها في بوابة التاجر */
export const STATUS_LABELS: Record<string, { label: string; cls: string }> = {
  pending: { label: 'قيد الانتظار', cls: 'bg-amber-500/10 text-amber-500 border-amber-500/20' },
  assigned: { label: 'تم التعيين', cls: 'bg-blue-500/10 text-blue-500 border-blue-500/20' },
  out_for_delivery: { label: 'جاري التوصيل', cls: 'bg-purple-500/10 text-purple-500 border-purple-500/20' },
  delivered: { label: 'تم التوصيل', cls: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' },
  returned: { label: 'مرتجع', cls: 'bg-rose-500/10 text-rose-500 border-rose-500/20' },
  cancelled: { label: 'مُلغاة', cls: 'bg-muted text-muted-foreground border-border' },
};

/** اسم الدور اللي عمل التحديث */
export const ACTOR_ROLE_LABELS: Record<string, string> = {
  admin: 'الإدارة',
  courier: 'المندوب',
  seller: 'التاجر',
  system: 'النظام',
};
