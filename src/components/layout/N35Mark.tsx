import { cn } from "@/lib/utils";

export function LotusEmblem({ className, tone = "sage" }: { className?: string; tone?: "sage" | "lavender" }) {
  const fillMain = tone === "lavender" ? "fill-lavender/20 stroke-lavender" : "fill-primary/70";
  const fillSide = tone === "lavender" ? "fill-lavender/12 stroke-lavender" : "fill-primary/48";
  const fillOuter = tone === "lavender" ? "fill-lavender/8 stroke-lavender" : "fill-primary/28";

  if (tone === "lavender") {
    return (
      <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={cn("h-8 w-8", className)}>
        <path
          d="M24 11C21.2 16 20.4 22.8 24 31.5C27.6 22.8 26.8 16 24 11Z"
          className={fillMain}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M23.5 31.5C17.4 28.8 13.8 23.6 13.8 17.5C18.5 19.6 21.8 24.4 23.5 31.5Z"
          className={fillSide}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M24.5 31.5C30.6 28.8 34.2 23.6 34.2 17.5C29.5 19.6 26.2 24.4 24.5 31.5Z"
          className={fillSide}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M17.5 33.8C19.8 35 28.2 35 30.5 33.8"
          className="stroke-lavender/65"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 64 44" fill="none" aria-hidden="true" className={cn("h-9 w-12", className)}>
      {/* Center petal */}
      <path d="M32 6C28 13.5 27.5 22.5 32 32.5C36.5 22.5 36 13.5 32 6Z" className={fillMain} />
      {/* Inner side petals */}
      <path d="M30.5 33C23 28.8 18.6 21.6 18.8 13.2C25 16.5 29 23.6 30.5 33Z" className={fillSide} />
      <path d="M33.5 33C41 28.8 45.4 21.6 45.2 13.2C39 16.5 35 23.6 33.5 33Z" className={fillSide} />
      {/* Outer resting petals */}
      <path d="M29 34.2C20.5 33.8 13.2 29.5 10.5 22.4C17.4 23.5 24 27.8 29 34.2Z" className={fillOuter} />
      <path d="M35 34.2C43.5 33.8 50.8 29.5 53.5 22.4C46.6 23.5 40 27.8 35 34.2Z" className={fillOuter} />
      {/* Soft ground curve */}
      <path d="M22 37.5C26 39 38 39 42 37.5" className="stroke-primary/40" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function LotusOrb({
  size = "md",
  className,
}: {
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const dims =
    size === "lg"
      ? "h-28 w-28"
      : size === "sm"
        ? "h-10 w-10"
        : "h-20 w-20";
  const iconDims =
    size === "lg"
      ? "h-14 w-14"
      : size === "sm"
        ? "h-6 w-6"
        : "h-11 w-11";

  return (
    <div
      className={cn(
        "lotus-orb-ring relative flex shrink-0 items-center justify-center rounded-full",
        dims,
        className,
      )}
    >
      <LotusEmblem tone="lavender" className={iconDims} />
    </div>
  );
}

export function N35Mark({
  className,
  layout = "stacked",
}: {
  className?: string;
  layout?: "stacked" | "inline";
}) {
  if (layout === "inline") {
    return (
      <div className={cn("inline-flex items-center gap-2", className)}>
        <LotusEmblem className="h-7 w-9 shrink-0" />
        <div className="flex flex-col leading-none">
          <span className="font-editorial text-lg font-medium tracking-tight text-foreground">
            N3:5
          </span>
          <span className="mt-0.5 text-[9px] tracking-[0.06em] text-muted-foreground">
            Understand · Heal · Thrive
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col items-center text-center", className)}>
      <LotusEmblem className="h-10 w-14" />
      <span className="mt-1 font-editorial text-[23px] leading-none font-medium tracking-tight text-foreground">
        N3:5
      </span>
      <span className="mt-1 text-[10px] tracking-[0.04em] text-muted-foreground">
        Understand · Heal · Thrive
      </span>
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