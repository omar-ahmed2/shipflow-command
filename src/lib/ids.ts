/**
 * كود التحقق اللي بيتطبع مع الشحنة (SH-XXXX).
 * رقم البوليصة مبقاش هنا: بيتولّد في الداتابيز بدالة next_tracking_id.
 */

export const generateVerificationCode = (): string => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'SH-';
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
};
