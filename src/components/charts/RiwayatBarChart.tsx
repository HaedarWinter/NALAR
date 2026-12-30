"use client"

import {
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { formatKcal } from "@/lib/format"

export interface RiwayatChartPoint {
  label: string
  fullDate: string
  kcal: number | null
  hasEntries: boolean
}

export default function RiwayatBarChart({
  data,
  targetKcal,
}: {
  data: RiwayatChartPoint[]
  targetKcal: number
}) {
  return (
    <div className="h-[240px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="#E4E6F0" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: "#585E6E", fontSize: 12 }}
            axisLine={{ stroke: "#E4E6F0" }}
            tickLine={false}
          />
          <YAxis
            domain={[0, (dataMax: number) => Math.max(dataMax || 0, targetKcal + 200)]}
            tick={{ fill: "#585E6E", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            width={48}
          />
          <Tooltip
            formatter={(value) =>
              value === null || value === undefined
                ? ["tidak dicatat", "Kalori"]
                : [`${formatKcal(Number(value))} kkal`, "Kalori"]
            }
            labelFormatter={(_, payload) => payload?.[0]?.payload?.fullDate ?? ""}
            contentStyle={{
              backgroundColor: "#FFFFFF",
              border: "1px solid #E4E6F0",
              borderRadius: 16,
            }}
          />
          <ReferenceLine y={targetKcal} stroke="#6351E2" strokeDasharray="4 4" />
          <Bar
            dataKey="kcal"
            fill="#6351E2"
            radius={[10, 10, 4, 4]}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
