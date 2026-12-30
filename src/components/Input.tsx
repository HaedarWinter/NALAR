import { useId, type InputHTMLAttributes } from "react"

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  hint?: string
}

export function Input({ label, error, hint, id, className = "", ...props }: InputProps) {
  const reactId = useId()
  const inputId = id ?? reactId

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="text-xs sm:text-sm font-semibold text-ink">
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        className={`h-12 w-full bg-mist px-4 text-base text-ink border rounded-2xl transition-colors duration-150 placeholder:text-muted placeholder:opacity-100 focus:bg-paper focus:outline-3 focus:outline-violet/20 focus:border-violet ${
          error ? "border-2 border-danger bg-paper" : "border-line"
        } ${className}`}
        {...props}
      />
      {hint && !error && <p className="text-xs text-muted">{hint}</p>}
      {error && <p className="text-sm font-medium text-danger">{error}</p>}
    </div>
  )
}
