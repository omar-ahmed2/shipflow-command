import { Link } from "react-router-dom";

const PrivacyPage = () => {
  return (
    <div dir="rtl" className="min-h-svh bg-background px-5 py-10">
      <div className="mx-auto max-w-2xl">
        <Link to="/" className="text-sm text-primary underline">
          العودة
        </Link>

        <h1 className="mt-6 text-2xl font-black">سياسة الخصوصية</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          آخر تحديث: {new Date().getFullYear()}
        </p>

        <div className="mt-6 space-y-5 text-sm leading-relaxed">
          <section>
            <h2 className="mb-1 font-bold">ما الذي نجمعه</h2>
            <p>
              بيانات حسابك (الاسم، البريد الإلكتروني، رقم الهاتف، الدور داخل النظام)،
              وبيانات الشحنات التي تُسجَّل في النظام: اسم العميل ورقمه وعنوانه، وقيمة
              الشحنة ورسوم الشحن، وحالة الشحنة، وسجل التحصيل النقدي والتسويات.
            </p>
          </section>

          <section>
            <h2 className="mb-1 font-bold">لماذا نجمعه</h2>
            <p>
              لتشغيل عمليات الشحن: إنشاء الشحنة، تعيين المندوب، تتبع التسليم، تحصيل
              المبلغ عند الاستلام، وتسوية مستحقات التجار والمناديب.
            </p>
          </section>

          <section>
            <h2 className="mb-1 font-bold">من يرى البيانات</h2>
            <p>
              إدارة الشركة ترى كل الشحنات. المندوب يرى الشحنات المسندة إليه فقط. التاجر
              يرى شحناته هو فقط. لا تُباع البيانات ولا تُشارك مع أي طرف خارج نطاق تشغيل
              الشحن.
            </p>
          </section>

          <section>
            <h2 className="mb-1 font-bold">أين تُحفظ</h2>
            <p>
              تُحفظ البيانات في قاعدة بيانات مستضافة لدى مزوّد خدمة سحابي، والوصول إليها
              محمي بصلاحيات لكل دور، ولا يصل إليها إلا من يحتاجها لأداء عمله.
            </p>
          </section>

          <section>
            <h2 className="mb-1 font-bold">مدة الحفظ وحقوقك</h2>
            <p>
              تُحفظ بيانات الشحنات للمدة اللازمة للمحاسبة والمتابعة. يمكنك طلب الاطلاع
              على بياناتك أو تصحيحها أو حذف حسابك بمراسلتنا على البريد أدناه.
            </p>
          </section>

          <section>
            <h2 className="mb-1 font-bold">التواصل</h2>
            <p>
              لأي استفسار بخصوص الخصوصية:{" "}
              <a href="mailto:elmona2026@gmail.com" className="text-primary underline">
                elmona2026@gmail.com
              </a>
            </p>
          </section>
        </div>

        <p className="mt-10 text-xs text-muted-foreground">
          © {new Date().getFullYear()} ELMona Shipping
        </p>
      </div>
    </div>
  );
};

export default PrivacyPage;
