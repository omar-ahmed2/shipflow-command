/** التاريخ الحالي بصيغة ISO — المصدر الوحيد للوقت في الواجهة. */
export const now = (): string => new Date().toISOString();
