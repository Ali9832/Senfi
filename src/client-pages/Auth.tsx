import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Building2 } from "lucide-react";
import { toast } from "sonner";
import { api, DEMO_MODE, PUBLIC_TEST_MODE } from "@/lib/api";
import { DEMO_PERSONAS } from "@/lib/demoData";
import { hasPermission, type Role } from "@/lib/access";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function AuthPage() {
  const navigate = useNavigate();
  const { user, loading, refresh } = useAuth();
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  useEffect(() => { if (!loading && user) navigate("/", { replace: true }); }, [loading, user, navigate]);
  async function enter(personaId?: string) {
    setBusy(true);
    try {
      if (PUBLIC_TEST_MODE && personaId) sessionStorage.setItem("public-test-persona", personaId);
      else await api("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password, personaId }) });
      await refresh();
      navigate("/", { replace: true });
    } catch (error) {
      toast.error("ورود ناموفق: " + (error instanceof Error ? error.message : "خطای ناشناخته"));
    } finally { setBusy(false); }
  }
  if (loading || user) return null;
  const personas = DEMO_PERSONAS.filter((persona) => hasPermission([...persona.user.roles] as Role[], "quality.manage"));
  return <div className="flex min-h-screen items-center justify-center bg-muted/30 p-4" dir="rtl"><Card className="w-full max-w-md">
    <CardHeader className="space-y-3 text-center"><div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground"><Building2 className="h-6 w-6" /></div><CardTitle>کنترل کیفیت خوابگاه</CardTitle><p className="text-sm text-muted-foreground">{DEMO_MODE || PUBLIC_TEST_MODE ? "نقش آزمایشی خود را برای ورود انتخاب کنید." : "برای دسترسی به بازرسی اتاق‌ها وارد شوید."}</p></CardHeader>
    <CardContent>{DEMO_MODE || PUBLIC_TEST_MODE ? <div className="grid gap-2">{personas.map((persona) => <button key={persona.id} type="button" disabled={busy} onClick={() => void enter(persona.id)} className="rounded-lg border p-3 text-right hover:bg-muted disabled:opacity-50"><span className="block font-medium">{persona.label}</span><span className="mt-1 block text-xs text-muted-foreground">{persona.description}</span></button>)}</div> : <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); void enter(); }}><div className="space-y-1"><Label htmlFor="email">ایمیل</Label><Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div><div className="space-y-1"><Label htmlFor="password">رمز عبور</Label><Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></div><Button type="submit" className="w-full" disabled={busy}>{busy ? "در حال ورود..." : "ورود"}</Button></form>}</CardContent>
  </Card></div>;
}
