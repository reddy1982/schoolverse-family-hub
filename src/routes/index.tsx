import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  Award,
  Bell,
  BookMarked,
  BookOpen,
  Building2,
  Bus,
  CalendarDays,
  CheckSquare,
  CreditCard,
  Eye,
  EyeOff,
  FileCheck2,
  Globe,
  GraduationCap,
  IdCard,
  Lock,
  MessageSquare,
  Package,
  Palette,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { SCHOOL_TENANTS } from "@/lib/erp-seed";
import { findSchoolByCode, useErp } from "@/lib/erp-store";
import type { UserRole } from "@/lib/erp-types";
import { SchoolCrest } from "@/components/SchoolCrest";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MERLINFLOW – White-Label School ERP Login" },
      { name: "description", content: "Sign in with your School Code to access Student, Faculty, or Admin portals." },
      { property: "og:title", content: "MERLINFLOW – White-Label School ERP Login" },
      { property: "og:description", content: "One multi-tenant School ERP for K-10 schools with dynamic school branding." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LoginPage,
});

const ROLES: { id: UserRole; label: string; desc: string; icon: typeof GraduationCap }[] = [
  { id: "student", label: "Student / Parent", desc: "Attendance, Bus, Fees & Diary", icon: GraduationCap },
  { id: "faculty", label: "Faculty", desc: "AM/PM Attendance & Marks", icon: Users },
  { id: "admin", label: "School Admin", desc: "Operations, Fees & Reports", icon: ShieldCheck },
];

const HOME_ICON_SERVICES = [
  { label: "AM/PM Attendance", icon: CheckSquare },
  { label: "Live Bus GPS", icon: Bus },
  { label: "Fee & Receipts", icon: CreditCard },
  { label: "Homework Diary", icon: BookOpen },
  { label: "Report Cards", icon: Award },
  { label: "Timetable", icon: CalendarDays },
  { label: "Digital QR ID", icon: IdCard },
  { label: "Library & Notes", icon: BookMarked },
  { label: "Practice Quiz", icon: Sparkles },
  { label: "Hall Tickets", icon: FileCheck2 },
  { label: "Parent Chat", icon: MessageSquare },
  { label: "HR & Payroll", icon: Wallet },
  { label: "Inventory", icon: Package },
  { label: "White-Label", icon: Palette },
  { label: "Website CMS", icon: Globe },
  { label: "Circulars", icon: Bell },
];

function LoginPage() {
  const { login, session, hydrated } = useErp();
  const navigate = useNavigate();
  const [schoolCode, setSchoolCode] = useState("MERLIN01");
  const [role, setRole] = useState<UserRole>("student");
  const [password, setPassword] = useState("merlin123");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const matchedSchool = findSchoolByCode(schoolCode);

  useEffect(() => {
    if (matchedSchool) {
      document.documentElement.setAttribute("data-school-theme", matchedSchool.theme);
    }
  }, [matchedSchool]);

  useEffect(() => {
    if (!hydrated || !session) return;
    navigate({ to: session.role === "admin" ? "/admin" : session.role === "faculty" ? "/faculty" : "/student" });
  }, [hydrated, session, navigate]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError("");
    const found = findSchoolByCode(schoolCode);
    if (!found) {
      setError("Invalid School Code. Try MERLIN01, OAK02, or SUN03.");
      return;
    }
    if (password.trim().length < 4) {
      setError("Please enter a valid password (at least 4 characters).");
      return;
    }
    login(found.code, role);
    toast.success(`Signed in to ${found.name}`);
    navigate({ to: role === "admin" ? "/admin" : role === "faculty" ? "/faculty" : "/student" });
  };

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[1.05fr_1fr]">
      {/* Brand Showcase Panel */}
      <section className="relative overflow-hidden bg-primary px-6 py-10 text-primary-foreground lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="pointer-events-none animate-float-slow absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-gold/25 blur-3xl" />
        <div className="pointer-events-none animate-float-slow absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-primary-foreground/10 blur-3xl" />

        <div className="relative flex items-center gap-3">
          <SchoolCrest initials={matchedSchool?.shortName ?? "MF"} size="md" />
          <div>
            <p className="font-display text-lg font-bold tracking-wide">
              {matchedSchool?.shortName ?? "MERLINFLOW"}
            </p>
            <p className="text-xs text-primary-foreground/75">SCHOOL IMS • MULTI-TENANT ERP</p>
          </div>
        </div>

        <div className="relative my-6 space-y-3 animate-fade-up">
          <p className="inline-flex items-center gap-2 rounded-full bg-primary-foreground/12 px-3 py-1 text-xs font-semibold text-brand-gold">
            <Building2 className="h-3.5 w-3.5" />
            White-Label K-10 School Platform
          </p>
          <h1 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">
            {matchedSchool ? matchedSchool.name : "One App. Every School's Own Identity."}
          </h1>
          <p className="max-w-md text-sm text-primary-foreground/80 sm:text-base">
            {matchedSchool
              ? `${matchedSchool.tagline} • ${matchedSchool.city}. Enter your credentials to open your branded portal.`
              : "Enter a school code to dynamically load that school's name, crest, and color theme."}
          </p>
        </div>

        {/* Animated Services Icon Grid on Homepage */}
        <div className="relative space-y-2.5 border-t border-primary-foreground/15 pt-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-gold">
            40+ Integrated School Services
          </p>
          <div className="grid grid-cols-4 gap-2">
            {HOME_ICON_SERVICES.map((svc, idx) => {
              const Icon = svc.icon;
              return (
                <div
                  key={svc.label}
                  style={{ animationDelay: `${idx * 35}ms` }}
                  className="animate-fade-up flex flex-col items-center gap-1.5 rounded-xl bg-primary-foreground/10 p-2.5 text-center backdrop-blur-sm transition-transform duration-200 hover:-translate-y-1 hover:bg-primary-foreground/16"
                >
                  <Icon className="h-4 w-4 text-brand-gold" />
                  <span className="line-clamp-1 text-[10px] font-semibold text-primary-foreground/95">
                    {svc.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Login Form Panel */}
      <section className="flex items-center justify-center px-4 py-8 sm:px-8 lg:p-12">
        <div className="animate-fade-up w-full max-w-md space-y-6 rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
          <div className="space-y-1 text-center">
            <h2 className="font-display text-2xl font-bold text-foreground">School Portal Sign In</h2>
            <p className="text-sm text-muted-foreground">Enter your School Code and password to continue</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="school-code">School Code</Label>
              <Input
                id="school-code"
                value={schoolCode}
                onChange={(e) => setSchoolCode(e.target.value.toUpperCase())}
                placeholder="e.g. MERLIN01"
                className="h-11 font-semibold uppercase tracking-wider"
                autoComplete="organization"
              />
              {matchedSchool ? (
                <p className="text-xs font-medium text-status-present">
                  Loaded: {matchedSchool.name} ({matchedSchool.accentLabel})
                </p>
              ) : (
                <p className="text-xs text-muted-foreground">Try MERLIN01, OAK02, or SUN03</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label>Select Portal</Label>
              <div className="grid grid-cols-3 gap-2">
                {ROLES.map((r) => {
                  const Icon = r.icon;
                  const active = role === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setRole(r.id)}
                      className={cn(
                        "flex flex-col items-center gap-1 rounded-xl border p-2.5 text-center transition-all",
                        active
                          ? "border-primary bg-primary text-primary-foreground shadow-sm"
                          : "border-border bg-background text-foreground hover:bg-accent",
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      <span className="text-xs font-semibold">{r.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11 pl-9 pr-10"
                  placeholder="Enter password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && <p className="rounded-lg bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">{error}</p>}

            <Button type="submit" className="h-11 w-full rounded-xl text-sm font-semibold">
              Sign In to {matchedSchool?.shortName ?? "Portal"}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </form>

          <div className="space-y-2 border-t border-border pt-4">
            <p className="text-center text-xs font-medium text-muted-foreground">
              Demo White-Label Schools (tap to preview live branding)
            </p>
            <div className="grid grid-cols-3 gap-2">
              {SCHOOL_TENANTS.map((t) => (
                <button
                  key={t.code}
                  type="button"
                  onClick={() => setSchoolCode(t.code)}
                  className={cn(
                    "rounded-lg border px-2 py-1.5 text-center text-xs font-semibold transition-colors",
                    schoolCode === t.code
                      ? "border-primary bg-secondary text-primary"
                      : "border-border bg-background text-muted-foreground hover:text-foreground",
                  )}
                >
                  {t.code}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
