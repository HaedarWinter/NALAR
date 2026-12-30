function Bone({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`rounded-2xl bg-line/65 motion-safe:animate-pulse ${className}`}
    />
  )
}

function NavChromeSkeleton() {
  return (
    <>
      {/* Desktop Top Navigation matching Nav.tsx h-17 */}
      <div className="hidden md:block bg-paper/95 border-b border-line/80">
        <div className="mx-auto flex h-17 max-w-[1240px] items-center justify-between gap-4 px-6">
          <div className="flex items-center gap-2.5">
            <Bone className="size-7 rounded-full" />
            <Bone className="h-5 w-16 rounded-full" />
          </div>
          <div className="flex items-center gap-2">
            <Bone className="h-10 w-24 rounded-full" />
            <Bone className="h-10 w-22 rounded-full" />
            <Bone className="h-10 w-20 rounded-full" />
            <Bone className="h-10 w-20 rounded-full" />
            <Bone className="h-10 w-20 rounded-full" />
          </div>
          <div className="flex items-center gap-2">
            <Bone className="h-10 w-24 rounded-full" />
            <Bone className="size-10 rounded-full" />
            <Bone className="h-10 w-36 rounded-full" />
          </div>
        </div>
      </div>

      {/* Mobile Compact Header matching Nav.tsx h-14 */}
      <div className="md:hidden bg-paper/95 border-b border-line/80">
        <div className="flex h-14 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Bone className="size-6 rounded-full" />
            <Bone className="h-4 w-14 rounded-full" />
          </div>
          <Bone className="h-9 w-24 rounded-full" />
        </div>
      </div>

      {/* Mobile Bottom Tab Bar Skeleton matching Nav.tsx */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-line bg-paper/95 px-2 py-1.5">
        <div className="mx-auto grid max-w-[480px] grid-cols-5 gap-1">
          <Bone className="h-12 rounded-2xl" />
          <Bone className="h-12 rounded-2xl" />
          <Bone className="h-12 rounded-2xl" />
          <Bone className="h-12 rounded-2xl" />
          <Bone className="h-12 rounded-2xl" />
        </div>
      </div>
    </>
  )
}

export function ChartCardSkeleton({ heightClass = "h-[240px]" }: { heightClass?: string }) {
  return (
    <div
      role="status"
      aria-label="Memuat grafik"
      className={`w-full ${heightClass} rounded-2xl bg-mist/70 border border-line/60 p-4 flex items-end gap-3`}
    >
      <Bone className="flex-1 h-2/5 rounded-t-xl" />
      <Bone className="flex-1 h-3/5 rounded-t-xl" />
      <Bone className="flex-1 h-4/5 rounded-t-xl" />
      <Bone className="flex-1 h-1/2 rounded-t-xl" />
      <Bone className="flex-1 h-3/4 rounded-t-xl" />
      <Bone className="flex-1 h-2/3 rounded-t-xl" />
      <Bone className="flex-1 h-4/5 rounded-t-xl" />
    </div>
  )
}

export function DashboardSkeleton() {
  return (
    <div className="min-h-screen bg-mist" aria-busy="true" aria-label="Memuat halaman utama">
      <NavChromeSkeleton />
      <div className="mx-auto max-w-[1240px] px-4 pt-4 pb-24 md:px-6 md:py-5 space-y-4">
        {/* Greeting + Mobile Quick Pills + Pill Search Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center gap-3 lg:gap-6">
          <div className="lg:w-[320px] space-y-1.5">
            <Bone className="h-7 w-40" />
            <Bone className="h-4 w-56" />
          </div>
          <div className="grid grid-cols-2 gap-2 lg:hidden">
            <Bone className="h-10 rounded-full" />
            <Bone className="h-10 rounded-full" />
          </div>
          <Bone className="h-11 flex-1 rounded-full" />
        </div>

        {/* 3-Column Bento Grid matching order-1 (Report center first on mobile) */}
        <div className="grid grid-cols-1 lg:grid-cols-[330px_1fr] xl:grid-cols-[315px_1.35fr_315px] gap-4 items-start">
          {/* Center Column first on mobile */}
          <div className="order-1 lg:col-start-2 lg:row-start-1 space-y-4">
            <div className="bento-card p-4 space-y-3">
              <div className="flex items-center justify-between">
                <Bone className="h-5 w-32" />
                <Bone className="h-4 w-20" />
              </div>
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                <div className="h-32 rounded-2xl bg-tint-sky/75 motion-safe:animate-pulse" />
                <div className="h-32 rounded-2xl bg-tint-amber/75 motion-safe:animate-pulse" />
                <div className="h-32 rounded-2xl bg-tint-lime/75 motion-safe:animate-pulse" />
                <div className="h-32 rounded-2xl bg-tint-coral/75 motion-safe:animate-pulse" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bento-card p-4 space-y-3">
                <Bone className="h-5 w-32" />
                <div className="grid grid-cols-3 gap-2">
                  <Bone className="h-24 rounded-2xl" />
                  <Bone className="h-24 rounded-2xl" />
                  <Bone className="h-24 rounded-2xl" />
                </div>
                <Bone className="h-4 w-full" />
              </div>
              <div className="bento-card p-4 space-y-3">
                <Bone className="h-5 w-32" />
                <ChartCardSkeleton heightClass="h-28" />
              </div>
            </div>
          </div>

          {/* Left Column: Schedule */}
          <div className="order-2 lg:col-start-1 lg:row-start-1 bento-card p-4 space-y-3">
            <Bone className="h-5 w-32" />
            <Bone className="h-12 w-full" />
            <div className="space-y-3 pt-1">
              <Bone className="h-11 w-full" />
              <Bone className="h-11 w-full" />
              <Bone className="h-11 w-full" />
              <Bone className="h-11 w-full" />
              <Bone className="h-11 w-full" />
            </div>
          </div>

          {/* Right Column: Quick Log + Scan Violet Card */}
          <div className="order-3 lg:col-start-2 lg:row-start-2 xl:col-start-3 xl:row-start-1 space-y-4">
            <div className="bento-card p-4 space-y-3">
              <Bone className="h-8 w-44 rounded-full" />
              <Bone className="h-11 w-full" />
              <Bone className="h-7 w-full rounded-full" />
              <div className="grid grid-cols-2 gap-2.5">
                <Bone className="h-12 w-full" />
                <Bone className="h-12 w-full" />
              </div>
              <Bone className="h-11 w-full rounded-full" />
            </div>
            <div className="h-36 w-full rounded-3xl bg-violet/25 motion-safe:animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  )
}

export function CatatSkeleton() {
  return (
    <div className="min-h-screen bg-mist" aria-busy="true" aria-label="Memuat Catat Makan">
      <NavChromeSkeleton />
      <div className="mx-auto max-w-[1240px] px-4 pt-4 pb-24 md:px-6 md:py-5 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-line">
          <div className="space-y-2">
            <Bone className="h-8 w-44" />
            <Bone className="h-4 w-72" />
          </div>
          <Bone className="h-12 w-full sm:w-56" />
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          <Bone className="h-12 rounded-full" />
          <Bone className="h-12 rounded-full" />
          <Bone className="h-12 rounded-full" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-6">
          <div className="bento-card p-5 space-y-4">
            <Bone className="h-12 w-full" />
            <Bone className="h-14 w-full" />
            <Bone className="h-14 w-full" />
            <Bone className="h-14 w-full" />
          </div>
          <div className="bento-card p-5 space-y-4">
            <Bone className="h-6 w-40" />
            <Bone className="h-24 w-full" />
            <Bone className="h-12 w-full rounded-full" />
          </div>
        </div>
      </div>
    </div>
  )
}

export function RiwayatSkeleton() {
  return (
    <div className="min-h-screen bg-mist" aria-busy="true" aria-label="Memuat Riwayat">
      <NavChromeSkeleton />
      <div className="mx-auto max-w-[1240px] px-4 pt-4 pb-24 md:px-6 md:py-5 space-y-6">
        <div className="flex justify-between items-end pb-4 border-b border-line">
          <div className="space-y-2">
            <Bone className="h-8 w-48" />
            <Bone className="h-4 w-80 max-w-full" />
          </div>
          <div className="flex gap-2">
            <Bone className="h-11 w-20 rounded-full" />
            <Bone className="h-11 w-20 rounded-full" />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="h-24 rounded-3xl bg-tint-amber/75 motion-safe:animate-pulse" />
          <div className="h-24 rounded-3xl bg-tint-sky/75 motion-safe:animate-pulse" />
          <div className="h-24 rounded-3xl bg-tint-lavender/75 motion-safe:animate-pulse" />
        </div>
        <div className="bento-card p-5 space-y-4">
          <Bone className="h-6 w-52" />
          <ChartCardSkeleton />
        </div>
        <div className="bento-card p-4 space-y-3">
          <Bone className="h-12 w-full" />
          <Bone className="h-12 w-full" />
          <Bone className="h-12 w-full" />
          <Bone className="h-12 w-full" />
        </div>
      </div>
    </div>
  )
}

export function BeratSkeleton() {
  return (
    <div className="min-h-screen bg-mist" aria-busy="true" aria-label="Memuat Berat & Saran">
      <NavChromeSkeleton />
      <div className="mx-auto max-w-[1240px] px-4 pt-4 pb-24 md:px-6 md:py-5 space-y-6">
        <div className="space-y-2 pb-4 border-b border-line">
          <Bone className="h-8 w-52" />
          <Bone className="h-4 w-80 max-w-full" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-6">
          <div className="space-y-5">
            <div className="bento-card p-5 space-y-3">
              <Bone className="h-6 w-40" />
              <Bone className="h-12 w-full" />
              <Bone className="h-12 w-full" />
              <Bone className="h-11 w-full rounded-full" />
            </div>
            <div className="bento-card p-5 space-y-3">
              <Bone className="h-6 w-44" />
              <div className="grid grid-cols-2 gap-3">
                <div className="h-16 rounded-2xl bg-tint-sky/75 motion-safe:animate-pulse" />
                <div className="h-16 rounded-2xl bg-tint-lavender/75 motion-safe:animate-pulse" />
              </div>
              <Bone className="h-12 w-full" />
            </div>
          </div>
          <div className="space-y-5">
            <div className="bento-card p-5 space-y-4">
              <Bone className="h-6 w-56" />
              <ChartCardSkeleton />
            </div>
            <div className="bento-card p-4 space-y-3">
              <Bone className="h-10 w-full" />
              <Bone className="h-10 w-full" />
              <Bone className="h-10 w-full" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function SayaSkeleton() {
  return (
    <div className="min-h-screen bg-mist" aria-busy="true" aria-label="Memuat Pengaturan">
      <NavChromeSkeleton />
      <div className="mx-auto max-w-[760px] px-4 pt-4 pb-24 md:py-5 space-y-6">
        <div className="flex justify-between items-center pb-4 border-b border-line">
          <div className="space-y-2">
            <Bone className="h-8 w-44" />
            <Bone className="h-4 w-56" />
          </div>
          <Bone className="h-11 w-24 rounded-full" />
        </div>
        <div className="flex flex-wrap gap-2">
          <Bone className="h-9 w-28 rounded-full" />
          <Bone className="h-9 w-28 rounded-full" />
          <Bone className="h-9 w-28 rounded-full" />
          <Bone className="h-9 w-28 rounded-full" />
        </div>
        <Bone className="h-72 w-full rounded-3xl" />
        <Bone className="h-44 w-full rounded-3xl" />
      </div>
    </div>
  )
}

export function AuthCardSkeleton() {
  return (
    <div className="min-h-screen hero-lavender flex flex-col justify-center px-4 py-10" aria-busy="true">
      <div className="mx-auto w-full max-w-[420px] space-y-5">
        <div className="flex flex-col items-center gap-2">
          <Bone className="h-10 w-32 rounded-full" />
          <Bone className="h-4 w-56" />
        </div>
        <div className="bento-card p-6 space-y-4">
          <Bone className="h-7 w-40" />
          <Bone className="h-11 w-full rounded-full" />
          <Bone className="h-12 w-full" />
          <Bone className="h-12 w-full" />
          <Bone className="h-12 w-full rounded-full" />
        </div>
      </div>
    </div>
  )
}

export function MulaiSkeleton() {
  return (
    <div className="min-h-screen bg-mist px-4 py-8" aria-busy="true">
      <div className="mx-auto max-w-[960px] space-y-6">
        <div className="flex justify-between pb-4 border-b border-line">
          <Bone className="h-7 w-28" />
          <Bone className="h-4 w-36" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-8">
          <Bone className="h-[520px] w-full rounded-3xl" />
          <Bone className="h-[360px] w-full rounded-3xl" />
        </div>
      </div>
    </div>
  )
}

export function DraftSkeleton() {
  return (
    <div className="min-h-screen bg-mist" aria-busy="true">
      <NavChromeSkeleton />
      <div className="mx-auto max-w-[720px] px-4 py-5 space-y-6">
        <Bone className="h-10 w-52" />
        <Bone className="h-96 w-full rounded-3xl" />
      </div>
    </div>
  )
}
