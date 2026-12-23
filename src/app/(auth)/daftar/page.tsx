export default function DaftarPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col gap-8 bg-paper px-4 py-8">
      <p className="text-xl font-extrabold">NALAR</p>
      <div>
        <h1 className="text-[28px] font-extrabold leading-8">Buat akun</h1>
        <p className="mt-3 text-muted">Isi data untuk mulai menghitung target harian.</p>
      </div>
      <form className="flex flex-col gap-4">
        {[["Nama lengkap", "text"], ["Email", "email"], ["Password, minimal 10 karakter", "password"], ["Kode undangan", "text"]].map(([label, type]) => (
          <label key={label} className="flex flex-col gap-2 text-base">
            {label}
            <input required type={type} className="h-12 rounded-base border border-line bg-paper px-3 text-base" />
          </label>
        ))}
        <button className="mt-2 h-12 rounded-base bg-ink px-4 font-bold text-paper">Daftar</button>
      </form>
    </main>
  )
}
