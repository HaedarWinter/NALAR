import { Flame, TrendingUp } from "lucide-react"
import { CircularMacroRing, SemiGaugeArc, SparkWaveSvg } from "@/components/BentoMetrics"
import { formatKcal } from "@/lib/format"

export interface LabelGiziProps {
  dateLabel: string
  targetKcal: number
  eatenKcal: number
  remainingKcal: number
  overKcal: number
  protein: { eaten: number; target: number }
  carbs: { eaten: number; target: number }
  fat: { eaten: number; target: number }
  title?: string
}

export function LabelGiziCard({
  dateLabel,
  targetKcal,
  eatenKcal,
  remainingKcal,
  overKcal,
  protein,
  carbs,
  fat,
  title = "Target Harian",
}: LabelGiziProps) {
  const isOver = overKcal > 0
  const calRatio = targetKcal > 0 ? eatenKcal / targetKcal : 0

  return (
    <section
      aria-label="Ringkasan Target Gizi Harian"
      className="bento-card p-5 space-y-4"
    >
      <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-line">
        <h2 className="type-card-title text-ink">{title}</h2>
        <span className="text-xs font-semibold text-muted tabular-nums">{dateLabel}</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="bg-tint-coral rounded-2xl p-4 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-ink">Kalori Harian</span>
            <span className="font-semibold text-muted tabular-nums">Target {formatKcal(targetKcal)}</span>
          </div>
          <SemiGaugeArc
            ratio={calRatio}
            accentColor={isOver ? "#C6352E" : "#E2554D"}
            trackColor="rgba(226,85,77,0.16)"
            centerIcon={<Flame className="size-4 text-coral" aria-hidden="true" />}
          />
          <div className="flex items-baseline justify-between gap-2">
            <span className="type-kpi-value text-ink">
              {formatKcal(eatenKcal)} <span className="text-xs font-bold text-muted">kkal</span>
            </span>
            <span className="text-xs font-bold text-ink tabular-nums">
              {isOver ? `Lebih ${formatKcal(overKcal)}` : `Sisa ${formatKcal(remainingKcal)}`}
            </span>
          </div>
        </div>

        <div className="bg-tint-sky rounded-2xl p-4 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-ink">Rekomendasi Harian</span>
            <TrendingUp className="size-3.5 text-sky" aria-hidden="true" />
          </div>
          <SparkWaveSvg
            values={[2200, 2450, 2600, 2580, targetKcal]}
            strokeColor="#2B84D8"
            fillColor="rgba(43,132,216,0.18)"
            smoothWave
          />
          <p className="text-xs font-semibold text-ink tabular-nums">
            {formatKcal(targetKcal)} kkal · 5 waktu makan terbagi
          </p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        <CircularMacroRing
          label="Lemak"
          grams={fat.eaten}
          targetGrams={fat.target}
          strokeColor="#156E60"
          bgClass="bg-tint-mint"
        />
        <CircularMacroRing
          label="Protein"
          grams={protein.eaten}
          targetGrams={protein.target}
          strokeColor="#D9821E"
          bgClass="bg-tint-amber"
        />
        <CircularMacroRing
          label="Karbo"
          grams={carbs.eaten}
          targetGrams={carbs.target}
          strokeColor="#6351E2"
          bgClass="bg-tint-lavender"
        />
      </div>
    </section>
  )
}
