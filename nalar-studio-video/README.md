# NALAR Studio Video (`nalar-studio-video`)

Proyek video promo SaaS terpisah berbasis **Remotion 4.0.552 + Three.js (`@remotion/three`) + Tailwind v4**, dirancang mengikuti ritme referensi peluncuran SaaS dengan identitas visual **NALAR**, guliran **Landing Page 3D**, seluruh fitur inti produk, animasi logo **Twin-Leaf**, subtitle `@remotion/captions`, skor audio 120 BPM tersinkronisasi, dan watermark **`@Haedar.`**.

## Komposisi Tersedia

| Composition ID | Resolusi | Durasi | Kegunaan |
|---|---|---|---|
| `NalarLaunch3D` | `1920×1080` (16:9) | `22.0s` (660f) | Master launch film + 3D Scroll Landing Page |
| `NalarLaunchVertical` | `1080×1920` (9:16) | `22.0s` (660f) | Versi vertikal Reels / Shorts / TikTok |
| `NalarLogoSting` | `1920×1080` (16:9) | `2.5s` (75f) | Animasi pembuka logo Twin-Leaf NALAR |

## Perintah

```bash
pnpm typecheck          # Cek TypeScript strict
pnpm studio             # Buka preview interaktif Remotion Studio
pnpm render             # Render MP4 1080p -> out/nalar-launch-3d.mp4
pnpm render:vertical    # Render MP4 vertikal -> out/nalar-launch-vertical.mp4
pnpm render:logo        # Render intro logo -> out/nalar-logo-sting.mp4
pnpm render:gif         # Render GIF ringkas untuk dokumentasi
```
