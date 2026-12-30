import type { ButtonHTMLAttributes } from "react"

type Variant =
  | "primary"
  | "leaf"
  | "lime"
  | "amber"
  | "violet"
  | "secondary"
  | "danger"
  | "ghost"

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  loading?: boolean
}

const variantClass: Record<Variant, string> = {
  primary:
    "bg-ink text-paper border border-ink hover:bg-ink/90 focus-visible:outline-violet",
  leaf:
    "bg-leaf text-paper border border-leaf hover:brightness-95 focus-visible:outline-ink",
  lime:
    "bg-lime text-ink border border-lime hover:brightness-95 focus-visible:outline-ink",
  amber:
    "bg-amber text-ink border border-amber hover:brightness-95 focus-visible:outline-ink",
  violet:
    "bg-violet text-paper border border-violet hover:bg-violet-deep focus-visible:outline-ink",
  secondary:
    "bg-paper text-ink border border-line hover:border-ink hover:bg-mist/60 focus-visible:outline-violet",
  danger:
    "bg-danger text-paper border border-danger hover:brightness-95 focus-visible:outline-ink",
  ghost:
    "bg-transparent text-ink border border-transparent hover:bg-mist focus-visible:outline-violet",
}

export function Button({
  variant = "primary",
  loading = false,
  disabled,
  className = "",
  type = "button",
  children,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={`inline-flex items-center justify-center gap-2 min-h-[44px] min-w-[44px] px-5 text-sm font-bold rounded-full transition-[transform,background-color,border-color,filter] duration-150 ease-[var(--ease-nalar)] active:scale-[0.98] focus-visible:outline-3 focus-visible:outline-offset-2 disabled:opacity-50 disabled:pointer-events-none cursor-pointer ${variantClass[variant]} ${className}`}
      {...props}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="inline-block size-4 border-2 border-current border-t-transparent rounded-full animate-spin"
        />
      )}
      {children}
    </button>
  )
}
