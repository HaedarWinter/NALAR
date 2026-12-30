import { clamp01, formatKcal, formatKg } from "@/lib/format"

export function SemiGaugeArc({
  ratio,
  accentColor,
  trackColor = "rgba(24,26,34,0.10)",
  centerIcon,
  showThumb = false,
}: {
  ratio: number
  accentColor: string
  trackColor?: string
  centerIcon?: React.ReactNode
  showThumb?: boolean
}) {
  const r = 34
  const cx = 44
  const cy = 42
  const startX = cx - r
  const startY = cy
  const endX = cx + r
  const endY = cy
  const d = `M ${startX} ${startY} A ${r} ${r} 0 0 1 ${endX} ${endY}`
  const pct = clamp01(ratio)

  const angleRad = Math.PI * (1 - pct)
  const thumbX = cx + r * Math.cos(angleRad)
  const thumbY = cy - r * Math.sin(angleRad)

  return (
    <div className="relative flex flex-col items-center justify-center">
      <svg viewBox="0 0 88 52" className="w-24 h-14 overflow-visible" aria-hidden="true">
        <path
          d={d}
          fill="none"
          stroke={trackColor}
          strokeWidth="8.5"
          strokeLinecap="round"
        />
        <path
          d={d}
          fill="none"
          stroke={accentColor}
          strokeWidth="8.5"
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray="100"
          strokeDashoffset={100 - Math.round(pct * 100)}
          style={{ transition: "stroke-dashoffset 400ms cubic-bezier(0.23, 1, 0.32, 1)" }}
        />
        {showThumb && (
          <circle
            cx={thumbX}
            cy={thumbY}
            r="5.5"
            fill="#FFFFFF"
            stroke={accentColor}
            strokeWidth="3"
          />
        )}
      </svg>
      {centerIcon && (
        <div className="absolute bottom-1 flex items-center justify-center">{centerIcon}</div>
      )}
    </div>
  )
}

export function CircularMacroRing({
  label,
  grams,
  targetGrams,
  strokeColor,
  bgClass,
}: {
  label: string
  grams: number
  targetGrams: number
  strokeColor: string
  bgClass: string
}) {
  const ratio = clamp01(targetGrams > 0 ? grams / targetGrams : 0)
  const r = 18
  const circumference = 2 * Math.PI * r
  const offset = circumference * (1 - ratio)

  return (
    <div className={`flex flex-col items-center justify-between gap-2 rounded-2xl px-2 py-3 ${bgClass}`}>
      <div className="relative size-12 flex items-center justify-center">
        <svg viewBox="0 0 44 44" className="size-12 -rotate-90" aria-hidden="true">
          <circle
            cx="22"
            cy="22"
            r={r}
            fill="none"
            stroke="rgba(24,26,34,0.08)"
            strokeWidth="4.5"
          />
          <circle
            cx="22"
            cy="22"
            r={r}
            fill="none"
            stroke={strokeColor}
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: "stroke-dashoffset 400ms cubic-bezier(0.23, 1, 0.32, 1)" }}
          />
        </svg>
        <span className="absolute text-[11px] font-extrabold text-ink tabular-nums">
          {Math.round(ratio * 100)}%
        </span>
      </div>

      <div className="text-center leading-tight">
        <p className="text-[11px] font-semibold text-muted">{label}</p>
        <p className="text-[15px] font-extrabold text-ink tabular-nums mt-0.5">
          {formatKcal(grams)}g
        </p>
        <p className="text-[11px] text-muted tabular-nums">/ {formatKcal(targetGrams)}g</p>
      </div>
    </div>
  )
}

export function SparkWaveSvg({
  values,
  strokeColor,
  fillColor,
  smoothWave = false,
}: {
  values: number[]
  strokeColor: string
  fillColor?: string
  smoothWave?: boolean
}) {
  const pts = values.length >= 2 ? values : [35, 55, 42, 72, 60, 82]
  const max = Math.max(...pts)
  const min = Math.min(...pts)
  const rawSpan = max - min
  const span = rawSpan > 0.001 ? rawSpan : 1

  const coords = pts.map((v, i) => {
    const x = Math.round((i / Math.max(1, pts.length - 1)) * 120)
    const y = rawSpan <= 0.001 ? 22 : Math.round(32 - ((v - min) / span) * 20)
    return { x, y }
  })

  const lineD = smoothWave
    ? coords
        .map((p, i) => {
          if (i === 0) return `M ${p.x} ${p.y}`
          const prev = coords[i - 1]
          const cx = Math.round((prev.x + p.x) / 2)
          return `C ${cx} ${prev.y}, ${cx} ${p.y}, ${p.x} ${p.y}`
        })
        .join(" ")
    : coords
        .map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`))
        .join(" ")

  const areaD = `${lineD} L 120 42 L 0 42 Z`

  return (
    <svg viewBox="0 0 120 42" className="w-full h-11 overflow-visible" aria-hidden="true">
      {fillColor && <path d={areaD} fill={fillColor} />}
      <path
        d={lineD}
        fill="none"
        stroke={strokeColor}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function formatWeightDelta(deltaKg: number | null): string {
  if (deltaKg === null) return "Butuh 3 timbang"
  const sign = deltaKg > 0 ? "+" : ""
  return `${sign}${formatKg(deltaKg)} kg/mg`
}
