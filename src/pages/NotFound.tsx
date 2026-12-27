import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404: attempted route", location.pathname);
  }, [location.pathname]);

  return (
    <div dir="rtl" className="flex min-h-svh items-center justify-center bg-muted px-6">
      <div className="text-center">
        <h1 className="mb-4 text-4xl font-bold">404</h1>
        <p className="mb-6 text-xl text-muted-foreground">الصفحة غير موجودة</p>
        <Link to="/" className="text-primary underline hover:text-primary/90">
          العودة إلى الصفحة الرئيسية
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
