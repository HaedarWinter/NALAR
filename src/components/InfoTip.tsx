"use client"

import { useEffect, useId, useRef, useState } from "react"
import { HelpCircle, X } from "lucide-react"

interface InfoTipProps {
  title: string
  body: string
  align?: "left" | "right"
}

export function InfoTip({ title, body, align = "left" }: InfoTipProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLSpanElement>(null)
  const panelId = useId()

  useEffect(() => {
    if (!open) return
    function onDocClick(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false)
    }
    document.addEventListener("mousedown", onDocClick)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("mousedown", onDocClick)
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

  return (
    <span ref={rootRef} className="relative inline-flex items-center">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-label={`Penjelasan ${title}`}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex size-6 items-center justify-center rounded-full text-muted hover:text-violet-deep hover:bg-tint-lavender transition-colors cursor-pointer focus-visible:outline-3 focus-visible:outline-violet"
      >
        <HelpCircle className="size-3.5" aria-hidden="true" />
      </button>

      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-label={title}
          className={`absolute top-full mt-2 z-40 w-64 sm:w-72 rounded-2xl bg-paper border border-line p-3.5 text-left shadow-[0_14px_34px_-12px_rgba(24,26,34,0.22)] ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          <div className="flex items-start justify-between gap-2 mb-1">
            <p className="text-xs font-extrabold text-ink">{title}</p>
            <button
              type="button"
              aria-label="Tutup penjelasan"
              onClick={() => setOpen(false)}
              className="text-muted hover:text-ink cursor-pointer"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          </div>
          <p className="text-xs leading-relaxed text-muted">{body}</p>
        </div>
      )}
    </span>
  )
}
