import { cn } from "@/lib/utils";

interface SchoolCrestProps {
  initials: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function SchoolCrest({ initials, size = "md", className }: SchoolCrestProps) {
  const dims = size === "sm" ? "h-9 w-9" : size === "lg" ? "h-16 w-16" : "h-11 w-11";
  return (
    <div
      className={cn(
        "relative grid shrink-0 place-items-center rounded-full bg-primary text-primary-foreground ring-2 ring-brand-gold/80 shadow-sm",
        dims,
        className,
      )}
    >
      <svg viewBox="0 0 40 40" className="h-full w-full p-1.5" aria-hidden="true">
        <path
          d="M20 4L33 9.5V19.5C33 27.6 27.4 33.8 20 36C12.6 33.8 7 27.6 7 19.5V9.5L20 4Z"
          fill="currentColor"
          fillOpacity="0.16"
          stroke="var(--brand-gold)"
          strokeWidth="2"
        />
        <text
          x="20"
          y="24"
          textAnchor="middle"
          fill="currentColor"
          fontSize="12"
          fontWeight="800"
          fontFamily="var(--font-display)"
        >
          {initials.slice(0, 2).toUpperCase()}
        </text>
      </svg>
    </div>
  );
}