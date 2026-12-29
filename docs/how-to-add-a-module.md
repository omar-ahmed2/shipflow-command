# إزاي تضيف حاجة جديدة

الخطوات دي مكتوبة على أساس مثال حقيقي: **إضافة «مصاريف المندوب»** — شاشة للمشرف يشوف بيها مصاريف كل مندوب.

## 1. القاعدة أوّلًا (`src/domain`)

لو الحاجة فيها قاعدة (حالة، انتقال، حساب فلوس)، ابدأ بيها هنا. مفيش React في الفولدر ده.

```ts
// src/domain/courier-expenses.ts
export const isReimbursable = (expense: { paidBy: 'courier' | 'company' }) =>
  expense.paidBy === 'courier';
```

## 2. الداتا (`src/data`)

كل نداء لـ Supabase ليه ملف في `src/data`. لو الحاجة جديدة خالص، اعمل ملف `courierExpenses.ts` وصدّره من `src/lib/api.ts`.

```ts
// src/data/courierExpenses.ts
import { supabase } from '@/lib/supabase';

export const courierExpenses = {
  getAll: async () => {
    const { data, error } = await supabase.from('courier_expenses').select('*');
    if (error) throw error;
    return data;
  },
};
```

قواعد:
- مفيش `toast` ولا `useState` هنا — الداتا بترجّع أو بترمي.
- الأرقام المالية تيجي من view جاهز، مش من جمع في الكود.
- أي كتابة لازم تكون محمية بـ RLS أو RPC على السيرفر.

## 3. المكوّن (`src/features/<المجال>/components`)

لو الشاشة فيها جزء عرض كبير، اعمله مكوّن مستقل ومرّره بالـ props.

```tsx
// src/features/expenses/components/ExpenseRow.tsx
export const ExpenseRow = ({ expense }: { expense: Expense }) => ( … );
```

## 4. الصفحة (`src/pages/<الدور>`)

الصفحة بتركّب وبتوصل الحالة بس.

```tsx
const ExpensesPage = () => {
  const { data = [], isLoading } = useQuery({ queryKey: ['courier_expenses'], queryFn: api.expenses.getAll });
  return isLoading ? <Spinner /> : <Table rows={data} />;
};
```

## 5. المسار والصلاحية

1. أضف المسار في `src/App.tsx` جوه شاشات الدور الصح.
2. لو الشاشة للمشرف بس، متضيفهاش في شاشات التاجر أو المندوب — وأي حد يفتحها بيتحوّل على صفحته.
3. الصلاحية الحقيقية في الداتابيز: policy جديدة على الجدول + `is_admin()` لو لازم.

## 6. اللغة

كل النصوص اللي بتظهر للمستخدم في `src/i18n/ar.ts`. مفيش نص عربي مكتوب جوه مكوّن إلا لو رسالة مؤقتة مقصودة.

## 7. قبل ما تدفع

```bash
# 1) الأسماء المستخدمة كلها متعرّفة (بيمنع الصفحة البيضا)
npm run check:names

# 2) الكود بيتبني
npx esbuild src/main.tsx --bundle --outfile=/tmp/out.js --alias:@=./src \
  --jsx=automatic --packages=external --loader:.css=empty --log-level=error

# 3) على الموقع الحقيقي بعد النشر
#    - اسم ملف الجافاسكريبت في index.html اتغيّر
#    - افتح الشاشة بنفسك وشوفها بعينك
```

## 8. لو الحاجة دي بتلمس الفلوس

- اقرأ `money.md` قبل ما تكتب سطر.
- أي مبلغ بيتعرض لازم ييجي من view، وأي تحصيل أو تسوية لازم يعدّي على RPC بيسجّل الحدث.
- اختبر على شحنة تجريبية واضحة الاسم، وبعدين امسحها.

## 9. لو الحاجة دي بتلمس الشحنة نفسها

اقرأ `shipment-lifecycle.md` — فيه الحالات المسموحة ومين بيغيّرها، وأي انتقال بره المسار بيتسجّل كتغيير إداري.
