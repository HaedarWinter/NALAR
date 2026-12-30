"use client"

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { formatKg } from "@/lib/format"

export interface BeratChartPoint {
  label: string
  fullDate: string
  kg: number
}

export default function BeratLineChart({ data }: { data: BeratChartPoint[] }) {
  return (
    <div className="h-[240px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="#E4E6F0" strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: "#585E6E", fontSize: 12 }}
            axisLine={{ stroke: "#E4E6F0" }}
          />
          <YAxis
            domain={["dataMin - 1", "dataMax + 1"]}
            tick={{ fill: "#585E6E", fontSize: 12 }}
            width={42}
            axisLine={false}
          />
          <Tooltip
            formatter={(val) => [`${formatKg(Number(val))} kg`, "Berat"]}
            labelFormatter={(_, payload) => payload?.[0]?.payload?.fullDate ?? ""}
            contentStyle={{
              backgroundColor: "#FFFFFF",
              border: "1px solid #E4E6F0",
              borderRadius: 16,
            }}
          />
          <Line
            type="monotone"
            dataKey="kg"
            stroke="#6351E2"
            strokeWidth={3}
            isAnimationActive={false}
            dot={{ fill: "#F5C443", stroke: "#6351E2", strokeWidth: 2, r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
