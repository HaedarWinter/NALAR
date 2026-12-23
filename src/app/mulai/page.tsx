export default function MulaiPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col gap-8 bg-paper px-4 py-8">
      <p className="text-xl font-extrabold">NALAR</p>
      <div><h1 className="text-[28px] font-extrabold leading-8">Langkah 1 dari 3</h1><p className="mt-3 text-muted">Data ini membantu menghitung target estimasi.</p></div>
      <form className="flex flex-col gap-4">
        <label className="flex flex-col gap-2">Tinggi badan, cm<input required type="number" min="120" max="230" className="h-12 rounded-base border border-line px-3 text-base" /></label>
        <label className="flex flex-col gap-2">Berat awal, kg<input required inputMode="decimal" min="30" max="250" className="h-12 rounded-base border border-line px-3 text-base" /></label>
        <label className="flex flex-col gap-2">Tanggal lahir<input required type="date" className="h-12 rounded-base border border-line px-3 text-base" /></label>
        <label className="flex flex-col gap-2">Jenis kelamin<select className="h-12 rounded-base border border-line px-3 text-base" defaultValue="male"><option value="male">Pria</option><option value="female">Wanita</option></select></label>
        <button className="h-12 rounded-base bg-ink px-4 font-bold text-paper">Lihat target</button>
      </form>
    </main>
  )
}
