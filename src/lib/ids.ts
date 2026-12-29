/**
 * توليد رقم البوليصة وكود التحقق.
 *
 * التوليد هنا مؤقت: الرقم بيتولّد في المتصفح لحد ما يتعمل في الداتابيز.
 * الضمان الحقيقي هو الـ unique index على shipments.tracking_id.
 */

export const generateTrackingId = (prefix: string = 'Elmona', sequence: number = 1): string => {
  const d = new Date();
  const dateStr = `${d.getDate()}${d.getMonth() + 1}${d.getFullYear()}`;
  const seqStr = sequence.toString().padStart(2, '0');
  const randomSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${dateStr}-${seqStr}-${randomSuffix}`;
};

export const generateVerificationCode = (): string => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'SH-';
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
};
