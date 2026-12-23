export default function MasukPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col gap-8 bg-paper px-4 py-8">
      <p className="text-xl font-extrabold">NALAR</p>
      <div>
        <h1 className="text-[28px] font-extrabold leading-8">Masuk</h1>
        <p className="mt-3 text-muted">CALORIES · NUTRITION · PROGRESS</p>
      </div>
      <form className="flex flex-col gap-4">
        <label className="flex flex-col gap-2 text-base">Email<input required type="email" className="h-12 rounded-base border border-line bg-paper px-3 text-base" /></label>
        <label className="flex flex-col gap-2 text-base">Password<input required type="password" className="h-12 rounded-base border border-line bg-paper px-3 text-base" /></label>
        <button className="mt-2 h-12 rounded-base bg-ink px-4 font-bold text-paper">Masuk</button>
      </form>
    </main>
  )
}
