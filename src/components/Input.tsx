import { InputHTMLAttributes } from "react"

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: string
}

export function Input({ className, error, ...props }: InputProps) {
  const baseStyle =
    "h-12 rounded-md border bg-paper px-4 text-base text-ink placeholder:text-muted focus:outline-none focus:outline-3 focus:outline-offset-2 focus:outline-ink disabled:bg-mist"
  const borderStyle = error ? "border-danger" : "border-line"

  return (
    <div className="flex flex-col">
      <input className={`${baseStyle} ${borderStyle} ${className || ""}`} {...props} />
      {error && <span className="text-sm text-danger mt-2">{error}</span>}
    </div>
  )
}
