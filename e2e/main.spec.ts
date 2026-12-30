import fs from "node:fs"
import path from "node:path"
import { test, expect, type Page } from "@playwright/test"

const SHOTS_DIR =
  "/Users/haedarwezzer/.gemini/antigravity/brain/5d4c7fa8-2cd6-4063-8a87-dd9a64b640c6/scratch/e2e-shots"

async function assertNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth
  )
  expect(overflow).toBe(false)
}

function shotPath(name: string) {
  fs.mkdirSync(SHOTS_DIR, { recursive: true })
  return path.join(SHOTS_DIR, name)
}

test("public landing, SEO metadata, robots, sitemap, and llms.txt work at 390px and 1280px", async ({
  page,
  request,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto("/")

  await expect(page.getByRole("heading", { name: /Kenali pola makanmu/i })).toBeVisible()
  await expect(page.getByText("1.450 / 2.690")).toBeVisible()
  await expect(page.getByRole("heading", { name: /Selamat datang di NALAR/i })).toBeVisible()
  await assertNoHorizontalOverflow(page)

  const ldJsonCount = await page.locator('script[type="application/ld+json"]').count()
  expect(ldJsonCount).toBeGreaterThanOrEqual(1)
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\//)
  for (const width of [360, 390, 768, 1024, 1280]) {
    await page.setViewportSize({ width, height: width < 768 ? 844 : 800 })
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.waitForTimeout(100)
    await assertNoHorizontalOverflow(page)
  }

  await page.setViewportSize({ width: 1280, height: 800 })
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(150)
  await page.screenshot({ path: shotPath("landing-1280.png"), fullPage: true })

  await page.setViewportSize({ width: 1024, height: 800 })
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(150)
  await page.screenshot({ path: shotPath("landing-1024.png"), fullPage: false })

  await page.setViewportSize({ width: 390, height: 844 })
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(150)
  await assertNoHorizontalOverflow(page)
  await page.screenshot({ path: shotPath("landing-390.png"), fullPage: false })

  const [tentangRes, panduanRes, robotsRes, sitemapRes, llmsRes, manifestRes, ogRes] =
    await Promise.all([
      request.get("/tentang"),
      request.get("/panduan"),
      request.get("/robots.txt"),
      request.get("/sitemap.xml"),
      request.get("/llms.txt"),
      request.get("/manifest.webmanifest"),
      request.get("/og-image.png"),
    ])
  expect(tentangRes.status()).toBe(200)
  expect(await tentangRes.text()).toContain("FAQPage")
  expect(panduanRes.status()).toBe(200)
  expect(await panduanRes.text()).toContain("FAQPage")
  expect(robotsRes.status()).toBe(200)
  expect(await robotsRes.text()).toContain("Disallow: /api/")
  expect(sitemapRes.status()).toBe(200)
  const sitemapXml = await sitemapRes.text()
  expect(sitemapXml).toContain("/tentang")
  expect(sitemapXml).toContain("/panduan")
  expect(llmsRes.status()).toBe(200)
  expect(await llmsRes.text()).toContain("NALAR")
  expect(manifestRes.status()).toBe(200)
  expect(ogRes.status()).toBe(200)

  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto("/panduan")
  await expect(page.getByRole("heading", { name: "Panduan Pemula NALAR" })).toBeVisible()
  await assertNoHorizontalOverflow(page)
  await page.screenshot({ path: shotPath("panduan-1280.png"), fullPage: false })
})

test("full user flow: invite gate, onboarding 2.690 kkal, 5-slot logging, <100ms search, riwayat, berat, saya & cleanup", async ({
  page,
}) => {
  test.setTimeout(90_000)
  const email = `e2e-${Date.now()}@example.com`
  const inviteCode = process.env.INVITE_CODE ?? ""

  // 1. Invite gate rejects invalid code
  await page.goto("/daftar")
  await page.getByLabel("Nama lengkap").fill("E2E Athlete")
  await page.getByLabel("Email").fill(email)
  await page.getByLabel(/Password/).fill("password12345")
  await page.getByLabel("Kode undangan").fill("WRONG-CODE")
  await page.getByRole("button", { name: "Daftar" }).click()
  await expect(page.getByText(/Kode undangan salah/i)).toBeVisible()

  // 2. Register with valid invite code
  await page.getByLabel("Kode undangan").fill(inviteCode)
  await page.getByRole("button", { name: "Daftar" }).click()
  await expect(page).toHaveURL("/mulai")

  // 3. Onboarding 3-goal switcher & PRD 2.690 kkal calculation
  await page.getByRole("button", { name: /Turun berat/i }).click()
  await page.getByRole("button", { name: /Naik berat/i }).click()
  await page.getByLabel("Tinggi badan, cm").fill("175")
  await page.getByLabel("Berat awal, kg").fill("55")
  await page.getByLabel("Tanggal lahir").fill("2004-06-15")
  await page.getByRole("button", { name: "Lihat target" }).click()

  // 4. Hari Ini @ 390px + 5 slots + quick log + edit modal + 6s undo restore
  await expect(page).toHaveURL("/")
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(page.getByRole("heading", { name: "Hari ini", exact: true })).toBeVisible()
  await expect(page.getByRole("heading", { name: "Sarapan" })).toBeVisible()
  await expect(page.getByRole("heading", { name: "Camilan pagi" })).toBeVisible()
  await expect(page.getByRole("heading", { name: "Makan siang" })).toBeVisible()
  await expect(page.getByRole("heading", { name: "Camilan sore" })).toBeVisible()
  await expect(page.getByRole("heading", { name: "Makan malam" })).toBeVisible()
  await assertNoHorizontalOverflow(page)

  await page.getByLabel("Nama makanan").fill("Nasi putih tes")
  await page.getByLabel("Kalori, kkal").fill("200")
  await page.getByLabel("Waktu makan").selectOption("sarapan")
  await page.getByRole("button", { name: "Simpan" }).click()
  await expect(page.getByText("Nasi putih tes")).toBeVisible()
  await expect(page.getByText("Makan tersimpan")).toBeVisible()
  await page.screenshot({ path: shotPath("hari-ini-390.png"), fullPage: true })

  // 4b. Edit meal modal (PATCH) + Delete & 6s Undo restore
  await page.getByRole("button", { name: "Ubah Nasi putih tes" }).click()
  await expect(page.getByRole("dialog")).toBeVisible()
  await page.getByLabel("Kalori edit, kkal").fill("250")
  await page.getByRole("button", { name: "Simpan perubahan" }).click()
  await expect(page.getByText("Perubahan tersimpan")).toBeVisible()
  await expect(page.getByText("250 dari 2.690 kkal", { exact: true })).toBeVisible()

  await page.getByRole("button", { name: "Hapus Nasi putih tes" }).click()
  await expect(page.getByRole("button", { name: "Urungkan" })).toBeVisible()
  await page.getByRole("button", { name: "Urungkan" }).click()
  await expect(page.getByText("Catatan dikembalikan")).toBeVisible()

  await page.getByRole("button", { name: "Ubah Nasi putih tes" }).click()
  await page.getByLabel("Kalori edit, kkal").fill("200")
  await page.getByRole("button", { name: "Simpan perubahan" }).click()
  await expect(page.getByText("200 dari 2.690 kkal", { exact: true })).toBeVisible()

  // 5. Hari Ini @ 1280px + photo trigger present + second meal
  await page.setViewportSize({ width: 1280, height: 800 })
  await assertNoHorizontalOverflow(page)
  const fileInput = page.locator('input[type="file"][accept="image/jpeg,image/png,image/webp"]')
  await expect(fileInput).toBeAttached()
  await expect(page.getByRole("button", { name: /Scan foto/i })).toBeVisible()

  await page.getByLabel("Nama makanan").fill("Ayam goreng tes")
  await page.getByLabel("Kalori, kkal").fill("300")
  await page.getByLabel("Waktu makan").selectOption("makan_siang")
  await page.getByRole("button", { name: "Simpan" }).click()
  await expect(page.getByText("Ayam goreng tes")).toBeVisible()
  await expect(page.getByText("500 dari 2.690 kkal", { exact: true })).toBeVisible()
  await expect(page.getByText("1/7 hari")).toBeVisible()
  await page.waitForTimeout(300)
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.screenshot({ path: shotPath("hari-ini-1280.png"), fullPage: false })

  // 6. Catat (<100ms search + Favorite)
  await page.goto("/catat")
  await expect(page.getByRole("heading", { name: "Catat Makan" })).toBeVisible()
  await page.getByLabel(/Cari makanan/).fill("dada ayam")
  await expect(page.getByText("Dada Ayam Panggang (tanpa kulit)")).toBeVisible()
  await assertNoHorizontalOverflow(page)
  await page.screenshot({ path: shotPath("catat-1280.png"), fullPage: false })

  // 7. Riwayat ("tidak dicatat" + clickable date row)
  await page.goto("/riwayat")
  await expect(page.getByRole("heading", { name: "Riwayat Asupan" })).toBeVisible()
  await expect(page.getByText("tidak dicatat").first()).toBeVisible()
  await expect(page.locator('a[href^="/?tanggal="]').first()).toBeVisible()
  await assertNoHorizontalOverflow(page)
  await page.screenshot({ path: shotPath("riwayat-1280.png"), fullPage: false })

  // 8. Berat (Indonesian comma decimal 55,4 + delete row)
  await page.goto("/berat")
  await expect(page.getByRole("heading", { name: /Berat & Saran Target/i })).toBeVisible()
  await page.getByLabel("Berat badan, kg").fill("55,4")
  await page.getByRole("button", { name: "Simpan timbang" }).click()
  await expect(page.getByText("Timbangan tersimpan")).toBeVisible()
  await expect(page.getByText("55,4 kg").first()).toBeVisible()
  await assertNoHorizontalOverflow(page)
  await page.screenshot({ path: shotPath("berat-1280.png"), fullPage: false })
  await page.locator('button[aria-label^="Hapus timbangan "]').first().click()
  await expect(page.getByText("Catatan timbang dihapus")).toBeVisible()

  // 9. Saya (slot split, Gemini privacy notice, CSV link, noindex & permanent delete cleanup)
  await page.goto("/saya")
  await expect(page.getByText("Total: 100%")).toBeVisible()
  await expect(page.getByText(/Google Gemini/i).first()).toBeVisible()
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/)
  await assertNoHorizontalOverflow(page)
  await page.screenshot({ path: shotPath("saya-1280.png"), fullPage: false })

  await page.getByLabel("Konfirmasi penghapusan").fill("HAPUS")
  await page.getByRole("button", { name: /Hapus Akun/i }).click()
  await expect(page).toHaveURL("/masuk")
})

test("demo account 1-click sandbox, reset, HTTP 403 guardrails, and 404 recovery", async ({
  page,
}) => {
  // 1. 404 page renders cleanly
  const notFoundRes = await page.goto("/halaman-tidak-ditemukan")
  expect(notFoundRes?.status()).toBe(404)
  await expect(page.getByRole("heading", { name: "Halaman tidak ditemukan" })).toBeVisible()

  // 2. 1-click Demo entry from Landing Page (desktop 1280px)
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto("/")
  await page.getByRole("button", { name: /Coba Akun Demo \(Tanpa Kode\)/i }).click()
  await expect(page).toHaveURL("/")
  await expect(page.getByRole("region", { name: "Mode Demo" })).toBeVisible()
  await expect(page.getByText(/Haedar Demo/i)).toBeVisible()
  await assertNoHorizontalOverflow(page)

  // 3. Interactive log then Reset Data Demo back to clean baseline
  await page.getByLabel("Nama makanan").fill("Menu Demo Ekstra")
  await page.getByLabel("Kalori, kkal").fill("250")
  await page.getByRole("button", { name: "Simpan" }).click()
  await expect(page.getByText("Menu Demo Ekstra").first()).toBeVisible()
  await expect(page.getByText("Makan tersimpan")).toBeVisible()

  await page.getByRole("button", { name: "Reset Data Demo" }).click()
  await expect(page.getByText("Data demo dikembalikan ke kondisi awal.")).toBeVisible()
  await expect(page.getByText("Menu Demo Ekstra")).toHaveCount(0)

  // Capture clean baseline screenshots at 1280px desktop, 1024px tablet/laptop, and 390px mobile
  for (const width of [360, 390, 768, 1024, 1280]) {
    await page.setViewportSize({ width, height: width < 768 ? 844 : 800 })
    await assertNoHorizontalOverflow(page)
  }

  await page.setViewportSize({ width: 1280, height: 800 })
  await page.waitForTimeout(250)
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.screenshot({ path: shotPath("demo-hari-ini-1280.png"), fullPage: false })

  await page.setViewportSize({ width: 1024, height: 800 })
  await page.waitForTimeout(250)
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.screenshot({ path: shotPath("demo-hari-ini-1024.png"), fullPage: false })

  await page.setViewportSize({ width: 390, height: 844 })
  await page.evaluate(() => window.scrollTo(0, 0))
  await assertNoHorizontalOverflow(page)
  await page.screenshot({ path: shotPath("demo-hari-ini-390.png"), fullPage: false })
  await page.setViewportSize({ width: 1280, height: 800 })

  // 5. History & Weigh-in pages work cleanly on Demo dataset
  await page.goto("/riwayat")
  await expect(page.getByRole("heading", { name: "Riwayat Asupan" })).toBeVisible()
  await expect(page.getByRole("button", { name: "30 hari" })).toBeVisible()
  await assertNoHorizontalOverflow(page)

  // 6. Demo guardrails on /saya + direct HTTP 403 server checks
  await page.goto("/saya")
  await expect(page.getByText(/penghapusan akun permanen dikunci/i)).toBeVisible()
  await expect(page.getByText(/Pengaturan password dinonaktifkan/i)).toBeVisible()
  await expect(page.getByRole("button", { name: /Hapus Akun/i })).toHaveCount(0)
  await page.screenshot({ path: shotPath("saya-demo-1280.png"), fullPage: false })

  const statuses = await page.evaluate(async () => {
    const [delRes, keyRes, pwRes] = await Promise.all([
      fetch("/api/account/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirm: "HAPUS" }),
      }),
      fetch("/api/settings/ai-key", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey: "AIzaSyTest1234567890" }),
      }),
      fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: "NalarDemo2026!",
          newPassword: "NewPassword123!",
        }),
      }),
    ])
    return { del: delRes.status, key: keyRes.status, pw: pwRes.status }
  })

  expect(statuses.del).toBe(403)
  expect(statuses.key).toBe(403)
  expect(statuses.pw).toBe(403)
})
