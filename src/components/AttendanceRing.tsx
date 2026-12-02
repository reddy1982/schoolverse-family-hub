interface AttendanceRingProps {
  percentage: number;
  present: number;
  absent: number;
  leave: number;
  subtitle?: string;
}

export function AttendanceRing({
  percentage,
  present,
  absent,
  leave,
  subtitle = "Overall Attendance",
}: AttendanceRingProps) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percentage));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative grid h-36 w-36 place-items-center">
        <svg className="h-36 w-36 -rotate-90" viewBox="0 0 128 128" aria-label={`${clamped}% attendance`}>
          <circle cx="64" cy="64" r={radius} fill="none" stroke="var(--muted)" strokeWidth="11" />
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            stroke="var(--status-present)"
            strokeWidth="11"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-display text-3xl font-bold text-foreground">{clamped}%</span>
          <span className="text-[11px] font-medium text-muted-foreground">{subtitle}</span>
        </div>
      </div>
      <div className="grid w-full grid-cols-3 gap-2">
        <div className="rounded-xl bg-kpi-mint px-2 py-2.5 text-center">
          <p className="font-display text-lg font-bold text-status-present">{present}</p>
          <p className="text-xs font-medium text-muted-foreground">Present</p>
        </div>
        <div className="rounded-xl bg-destructive/10 px-2 py-2.5 text-center">
          <p className="font-display text-lg font-bold text-status-absent">{absent}</p>
          <p className="text-xs font-medium text-muted-foreground">Absent</p>
        </div>
        <div className="rounded-xl bg-kpi-peach px-2 py-2.5 text-center">
          <p className="font-display text-lg font-bold text-status-leave">{leave}</p>
          <p className="text-xs font-medium text-muted-foreground">Leave</p>
        </div>
      </div>
    </div>
  );
}