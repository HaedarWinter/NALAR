import type { ReactNode } from "react"

export type BadgeVariant =
  | "protein"
  | "carbs"
  | "fat"
  | "danger"
  | "warning"
  | "neutral"
  | "soft-amber"
  | "soft-lime"
  | "soft-sky"
  | "soft-lavender"
  | "soft-coral"

interface BadgeProps {
  variant?: BadgeVariant
  children: ReactNode
  className?: string
}

const variantStyles: Record<BadgeVariant, string> = {
  protein: "bg-protein text-paper",
  carbs: "bg-carbs text-paper",
  fat: "bg-fat text-paper",
  danger: "bg-danger text-paper",
  warning: "bg-amber text-ink",
  neutral: "bg-mist text-ink border border-line",
  "soft-amber": "bg-tint-amber text-ink border border-amber/40",
  "soft-lime": "bg-tint-lime text-ink border border-leaf/20",
  "soft-sky": "bg-tint-sky text-ink border border-sky/25",
  "soft-lavender": "bg-tint-lavender text-ink border border-violet/20",
  "soft-coral": "bg-tint-coral text-ink border border-coral/25",
}

export function Badge({ variant = "neutral", children, className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 text-xs font-semibold rounded-full tabular-nums whitespace-nowrap ${variantStyles[variant]} ${className}`}
    >
      {children}
    </span>
  )
}
