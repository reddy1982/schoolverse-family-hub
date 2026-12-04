import {
  Bell,
  CheckCircle2,
  Globe,
  Palette,
  RotateCcw,
  Shield,
  SlidersHorizontal,
  Target,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useErp, type StudentSettings } from "@/lib/erp-store";
import type { SchoolThemeId } from "@/lib/erp-types";
import { cn } from "@/lib/utils";

const THEME_OPTIONS: {
  id: SchoolThemeId;
  label: string;
  swatch: string;
  subtitle: string;
}[] = [
  {
    id: "merlin",
    label: "Royal Navy",
    swatch: "bg-[#1a3365]",
    subtitle: "Default school navy & gold",
  },
  {
    id: "oakridge",
    label: "Emerald",
    swatch: "bg-[#0d6b56]",
    subtitle: "High-contrast emerald",
  },
  {
    id: "sunrise",
    label: "Crimson",
    swatch: "bg-[#9e2234]",
    subtitle: "Warm crimson & amber",
  },
];

const LANGUAGES: StudentSettings["preferredLanguage"][] = ["English", "Telugu", "Hindi"];

const TARGET_PRESETS: StudentSettings["attendanceTarget"][] = [75, 80, 85, 90];

export function StudentSettingsView() {
  const { studentSettings, updateStudentSettings, resetDemoData } = useErp();
  const [confirmReset, setConfirmReset] = useState(false);

  const toggleItems: {
    key: keyof Pick<
      StudentSettings,
      "examAlerts" | "busAlerts" | "homeworkReminders" | "attendanceWarnings" | "weeklyDigest"
    >;
    label: string;
    desc: string;
  }[] = [
    {
      key: "examAlerts",
      label: "Exam Schedule & Report Alerts",
      desc: "Notify when FA/SA marks or hall tickets publish",
    },
    {
      key: "busAlerts",
      label: "Live Bus Arrival Updates",
      desc: "Get ETA updates before morning pickup",
    },
    {
      key: "homeworkReminders",
      label: "Assignments & Diary Reminders",
      desc: "Remind about pending submissions & teacher feedback",
    },
    {
      key: "attendanceWarnings",
      label: "Attendance Target Warnings",
      desc: "Alert when term attendance drops below target",
    },
    {
      key: "weeklyDigest",
      label: "Weekly Parent Summary",
      desc: "Receive Sunday summary of quizzes & progress",
    },
  ];

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="rounded-2xl bg-primary p-4 text-primary-foreground shadow-sm space-y-1">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-gold">
          <SlidersHorizontal className="h-4 w-4" /> Portal Preferences
        </span>
        <h2 className="font-display text-lg font-bold">Student Settings</h2>
        <p className="text-xs text-primary-foreground/80">
          Customize theme appearance, alerts, attendance goal &amp; language
        </p>
      </div>

      {/* Theme Appearance */}
      <div className="rounded-2xl border border-border bg-surface p-4 space-y-3 shadow-2xs">
        <div className="flex items-center gap-2">
          <Palette className="h-4 w-4 text-primary" />
          <h3 className="font-display text-base font-bold">App Theme</h3>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {THEME_OPTIONS.map((theme) => {
            const active = studentSettings.preferredTheme === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  updateStudentSettings({ preferredTheme: theme.id });
                  toast.success(`Switched theme to ${theme.label}`);
                }}
                className={cn(
                  "flex min-h-20 flex-col items-start justify-between rounded-xl border p-2.5 text-left transition",
                  active
                    ? "border-primary bg-primary/5 ring-2 ring-primary/25"
                    : "border-border bg-background hover:bg-muted/60",
                )}
              >
                <span className={cn("h-5 w-5 rounded-full shadow-xs", theme.swatch)} />
                <div>
                  <p className="text-xs font-extrabold text-foreground">{theme.label}</p>
                  <p className="text-[10px] leading-tight text-muted-foreground">
                    {theme.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Notification Preferences */}
      <div className="rounded-2xl border border-border bg-surface p-4 space-y-3 shadow-2xs">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-primary" />
          <h3 className="font-display text-base font-bold">Notification Alerts</h3>
        </div>
        <div className="divide-y divide-border">
          {toggleItems.map((item) => (
            <div
              key={item.key}
              className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
            >
              <div className="min-w-0">
                <p className="text-xs font-bold text-foreground">{item.label}</p>
                <p className="text-[11px] text-muted-foreground">{item.desc}</p>
              </div>
              <Switch
                aria-label={item.label}
                checked={studentSettings[item.key]}
                onCheckedChange={(checked) => updateStudentSettings({ [item.key]: checked })}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Attendance Goal & Language */}
      <div className="rounded-2xl border border-border bg-surface p-4 space-y-4 shadow-2xs">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-xs font-bold text-foreground">
              <Target className="h-4 w-4 text-primary" /> Attendance Target Goal
            </span>
            <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-bold text-primary">
              {studentSettings.attendanceTarget}%
            </span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {TARGET_PRESETS.map((goal) => {
              const active = studentSettings.attendanceTarget === goal;
              return (
                <button
                  key={goal}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    updateStudentSettings({ attendanceTarget: goal });
                    toast.success(`Default attendance goal set to ${goal}%`);
                  }}
                  className={cn(
                    "min-h-10 rounded-xl border text-xs font-bold transition",
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-foreground",
                  )}
                >
                  {goal}%
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2 border-t border-border pt-3">
          <span className="flex items-center gap-1.5 text-xs font-bold text-foreground">
            <Globe className="h-4 w-4 text-primary" /> Preferred App Language
          </span>
          <div className="grid grid-cols-3 gap-2">
            {LANGUAGES.map((lang) => {
              const active = studentSettings.preferredLanguage === lang;
              return (
                <button
                  key={lang}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    updateStudentSettings({ preferredLanguage: lang });
                    toast.success(`Language preference saved: ${lang}`);
                  }}
                  className={cn(
                    "min-h-10 rounded-xl border text-xs font-bold transition",
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-foreground",
                  )}
                >
                  {lang}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Sync Status & Reset Demo Data */}
      <div className="rounded-2xl border border-border bg-surface p-4 space-y-3 shadow-2xs">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="flex items-center gap-1.5 font-bold text-foreground">
            <Shield className="h-4 w-4 text-emerald-600" /> Data &amp; Storage
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5" /> Auto-Saved
          </span>
        </div>

        {!confirmReset ? (
          <Button
            type="button"
            variant="outline"
            onClick={() => setConfirmReset(true)}
            className="min-h-10 w-full rounded-xl text-xs font-bold"
          >
            <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Reset Demo Portal Data
          </Button>
        ) : (
          <div className="space-y-2 rounded-xl border border-rose-200 bg-rose-50/70 p-3">
            <p className="text-xs font-bold text-rose-900">
              Restore original student marks, quizzes, fees &amp; settings?
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setConfirmReset(false)}
                className="min-h-9 rounded-lg text-xs font-bold"
              >
                Cancel
              </Button>
              <Button
                type="button"
                size="sm"
                variant="destructive"
                onClick={() => {
                  resetDemoData();
                  setConfirmReset(false);
                  toast.success("All student portal data reset to defaults");
                }}
                className="min-h-9 rounded-lg text-xs font-bold"
              >
                Confirm Reset
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
