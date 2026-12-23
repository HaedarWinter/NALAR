# Cara mulai di opencode

1. Buat folder repo, salin semua file paket ini, lalu `git init`. Pastikan skill `ponytail-audit` kamu ada di `.opencode/skills/`.
2. Pasang skill Matt Pocock: `npx skills@latest add mattpocock/skills -a opencode` (ikutkan `setup-matt-pocock-skills`).
3. Jalankan `setup-matt-pocock-skills`. Jawaban yang disarankan: issue tracker **local markdown**; domain docs **single-context**; blok "Agent skills" diedit di **AGENTS.md** (bukan CLAUDE.md).
4. Siapkan: database Neon, API key Gemini dari Google AI Studio, isi `.env.local` (setelah Task 1).
5. Tempel prompt ini:

```
Baca AGENTS.md. Pakai skill grill-with-docs untuk menguji docs/PRD.md
dan rencana di docs/superpowers/plans/. Jangan menulis kode dulu.
Tanya satu per satu.
```

6. Setelah sepakat: `to-tickets` dari rencana itu.
7. Kerjakan:

```
Pakai skill implement dan tdd. Kerjakan tiket berikutnya sampai
cek wajib lulus, commit, lalu lanjut. Untuk UI ikuti docs/design.md
dan isi checklist anti-slop.
```

8. Selesai beberapa tiket: `code-review`. Sebelum rilis: `ponytail-audit`.
