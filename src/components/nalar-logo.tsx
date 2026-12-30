import Link from "next/link"

interface NalarLogoProps {
  animated?: boolean
  showWordmark?: boolean
  href?: string
  size?: "sm" | "md" | "lg"
  inverted?: boolean
}

const sizeMap = {
  sm: 24,
  md: 28,
  lg: 40,
}

export function NalarLogo({
  animated = false,
  showWordmark = true,
  href,
  size = "md",
  inverted = false,
}: NalarLogoProps) {
  const px = sizeMap[size]

  const mark = (
    <span className="inline-flex items-center gap-2 select-none">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 256 256"
        width={px}
        height={px}
        aria-hidden="true"
        className={`shrink-0 ${animated ? "nalar-logo-anim" : ""}`}
      >
        <path
          fill={inverted ? "#FFFFFF" : "#6351E2"}
          pathLength={animated ? 1 : undefined}
          stroke={animated ? (inverted ? "#FFFFFF" : "#6351E2") : undefined}
          strokeWidth={animated ? 6 : undefined}
          strokeLinecap={animated ? "round" : undefined}
          strokeLinejoin={animated ? "round" : undefined}
          className={animated ? "nalar-logo-stem" : undefined}
          d="M 38 201 V 56 C 38 42 48 34 62 34 C 72 34 80 40 86 50 L 143 149 C 148 158 145 168 137 174 C 129 180 119 178 114 169 L 80 110 V 201 C 80 213 71 222 59 222 C 47 222 38 213 38 201 Z"
        />
        <path
          fill={inverted ? "#FFFFFF" : "#3F831B"}
          fillRule="evenodd"
          pathLength={animated ? 1 : undefined}
          stroke={animated ? (inverted ? "#FFFFFF" : "#3F831B") : undefined}
          strokeWidth={animated ? 6 : undefined}
          strokeLinecap={animated ? "round" : undefined}
          strokeLinejoin={animated ? "round" : undefined}
          className={animated ? "nalar-logo-leaf" : undefined}
          d="M 152 214 C 144 140 164 66 218 34 C 228 110 212 186 170 219 C 162 224 153 222 152 214 Z M 173 180 C 187 144 196 108 202 74 C 187 108 176 144 166 178 C 164 183 171 185 173 180 Z"
        />
      </svg>
      {showWordmark && (
        <span
          className={`font-extrabold tracking-tight ${
            size === "lg" ? "text-xl" : "text-[17px]"
          } ${inverted ? "text-paper" : "text-ink"}`}
        >
          NALAR
        </span>
      )}
    </span>
  )

  if (href) {
    return (
      <Link
        href={href}
        prefetch={false}
        aria-label="NALAR Beranda"
        className="inline-flex items-center rounded-full focus-visible:outline-3 focus-visible:outline-violet focus-visible:outline-offset-2"
      >
        {mark}
      </Link>
    )
  }

  return mark
}
