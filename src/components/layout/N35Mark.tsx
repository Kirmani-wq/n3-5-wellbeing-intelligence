import { cn } from "@/lib/utils";

export function N35Mark({ className }: { className?: string }) {
  return (
    <div className={cn("inline-flex items-center gap-2.5", className)}>
      <svg
        width="30"
        height="30"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1"
          y="1"
          width="30"
          height="30"
          rx="9"
          className="fill-primary-soft stroke-primary/25"
          strokeWidth="1"
        />
        <path
          d="M7 20.5H25"
          className="stroke-primary/55"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <path
          d="M11.5 20.5C11.5 17.4624 13.5147 15 16 15C18.4853 15 20.5 17.4624 20.5 20.5"
          className="fill-sunrise-soft stroke-sunrise"
          strokeWidth="1.25"
        />
        <path
          d="M16 9.5V12M10.8 12.2L12.3 13.7M21.2 12.2L19.7 13.7"
          className="stroke-primary"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>
      <div className="flex flex-col leading-none">
        <span className="font-editorial text-[19px] font-medium tracking-tight text-foreground">
          N3:5
        </span>
        <span className="mt-0.5 text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
          Wellbeing
        </span>
      </div>
    </div>
  );
}

export function BotanicalHairline({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 20"
      fill="none"
      aria-hidden="true"
      className={cn("h-4 w-24 text-primary/45", className)}
    >
      <path d="M2 10H44M76 10H118" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" />
      <path
        d="M52 10C55 6 60 5 60 10C60 15 55 14 52 10Z"
        stroke="currentColor"
        strokeWidth="0.9"
      />
      <path
        d="M68 10C65 6 60 5 60 10C60 15 65 14 68 10Z"
        stroke="currentColor"
        strokeWidth="0.9"
      />
    </svg>
  );
}