import { AuthForm } from "@/components/auth-form"

export default function MasukPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[480px] flex-col gap-8 bg-paper px-4 py-8">
      <p className="text-xl font-extrabold">NALAR</p>
      <div><h1 className="text-[28px] font-extrabold leading-8">Masuk</h1><p className="mt-3 text-muted">CALORIES · NUTRITION · PROGRESS</p></div>
      <AuthForm mode="sign-in" />
    </main>
  )
}
