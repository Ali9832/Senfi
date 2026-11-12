import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Building2, ClipboardCheck, LogOut, Moon, Sun } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { PUBLIC_TEST_MODE } from "@/lib/api";
import { usePreferences } from "@/store/preferences";
import { cn } from "@/lib/utils";

export default function DormLayout({ children }: { children: React.ReactNode }) {
  const { user, roles, signOut } = useAuth();
  const { themeMode, setThemeMode } = usePreferences();
  const [hour, setHour] = useState(() => new Date().getHours());
  useEffect(() => {
    const timer = setInterval(() => setHour(new Date().getHours()), 60_000);
    return () => clearInterval(timer);
  }, []);
  const isDark = themeMode === "dark" || (themeMode === "auto" && (hour < 6 || hour >= 18));
  const navClass = ({ isActive }: { isActive: boolean }) => cn(
    "flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors sm:justify-start",
    isActive ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
  );
  return <div className="min-h-screen bg-muted/30" dir="rtl">
    <header className="border-b bg-background">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 font-bold"><Building2 className="h-5 w-5 text-primary" />کنترل کیفیت خوابگاه</Link>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Button variant="outline" size="sm" onClick={() => setThemeMode(isDark ? "light" : "dark")} aria-label={isDark ? "فعال کردن تم روشن" : "فعال کردن تم تیره"}>
            {isDark ? <Sun className="h-4 w-4 sm:ml-1" /> : <Moon className="h-4 w-4 sm:ml-1" />}
            <span className="hidden sm:inline">{isDark ? "تم روشن" : "تم تیره"}</span>
          </Button>
          <span className="max-w-32 truncate sm:max-w-none">{[user?.firstName, user?.lastName].filter(Boolean).join(" ")}</span>
          <Button variant="ghost" size="sm" onClick={() => void signOut()}><LogOut className="h-4 w-4 ml-1" />{PUBLIC_TEST_MODE ? "تغییر نقش" : "خروج"}</Button>
        </div>
      </div>
      <nav aria-label="بخش‌های کنترل کیفیت خوابگاه" className="mx-auto flex max-w-5xl gap-2 px-4 pb-3 sm:px-6">
        <NavLink to="/" end className={navClass}><ClipboardCheck className="h-4 w-4" />بازرسی اتاق</NavLink>
        {roles.includes("admin") && <NavLink to="/rooms" className={navClass}><Building2 className="h-4 w-4" />مدیریت اتاق‌ها</NavLink>}
      </nav>
    </header>
    <main className="mx-auto max-w-5xl p-3 sm:p-6">{children}</main>
  </div>;
}
