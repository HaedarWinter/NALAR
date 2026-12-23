import { AuthForm } from "@/components/auth-form"

export default function DaftarPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col gap-8 bg-paper px-4 py-8">
      <p className="text-xl font-extrabold">NALAR</p>
      <div><h1 className="text-[28px] font-extrabold leading-8">Buat akun</h1><p className="mt-3 text-muted">Isi data untuk mulai menghitung target harian.</p></div>
      <AuthForm mode="sign-up" />
    </main>
  )
}
