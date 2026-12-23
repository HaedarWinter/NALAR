import { test, expect } from "@playwright/test"

test("user can register, set profile, and reach Hari Ini", async ({ page }) => {
  const email = `test-${Date.now()}@example.com`
  const inviteCode = process.env.INVITE_CODE ?? ""

  await page.goto("/daftar")
  await page.getByLabel("Nama lengkap").fill("Test User")
  await page.getByLabel("Email").fill(email)
  await page.getByLabel(/Password/).fill("password1234")
  await page.getByLabel("Kode undangan").fill(inviteCode)
  await page.getByRole("button", { name: "Daftar" }).click()

  await expect(page).toHaveURL("/mulai")
  await page.getByLabel("Tinggi badan, cm").fill("175")
  await page.getByLabel("Berat awal, kg").fill("55")
  await page.getByLabel("Tanggal lahir").fill("2000-01-01")
  await page.getByRole("button", { name: "Lihat target" }).click()

  await expect(page).toHaveURL("/")
  await expect(page.getByText("Hari ini")).toBeVisible()
})

test("user can log manual meal at 390px and 1280px", async ({ page }) => {
  const email = `test-${Date.now()}@example.com`
  const inviteCode = process.env.INVITE_CODE ?? ""

  await page.goto("/daftar")
  await page.getByLabel("Nama lengkap").fill("Test User")
  await page.getByLabel("Email").fill(email)
  await page.getByLabel(/Password/).fill("password1234")
  await page.getByLabel("Kode undangan").fill(inviteCode)
  await page.getByRole("button", { name: "Daftar" }).click()

  await expect(page).toHaveURL("/mulai")
  await page.getByLabel("Tinggi badan, cm").fill("175")
  await page.getByLabel("Berat awal, kg").fill("55")
  await page.getByLabel("Tanggal lahir").fill("2000-01-01")
  await page.getByRole("button", { name: "Lihat target" }).click()

  await expect(page).toHaveURL("/")

  // Test at 390px
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByLabel("Nama makanan").fill("Nasi putih")
  await page.getByLabel("Kalori, kkal").fill("200")
  await page.getByLabel("Waktu makan").selectOption("breakfast")
  await page.getByRole("button", { name: "Simpan" }).click()
  await expect(page.getByText("Nasi putih")).toBeVisible()
  await expect(page.getByText("200 kkal")).toBeVisible()

  // Test at 1280px
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.getByLabel("Nama makanan").fill("Ayam goreng")
  await page.getByLabel("Kalori, kkal").fill("300")
  await page.getByLabel("Waktu makan").selectOption("lunch")
  await page.getByRole("button", { name: "Simpan" }).click()
  await expect(page.getByText("Ayam goreng")).toBeVisible()
  await expect(page.getByText("300 kkal")).toBeVisible()
})

test("photo upload UI is visible and interactive at 390px and 1280px", async ({ page }) => {
  const email = `test-${Date.now()}@example.com`
  const inviteCode = process.env.INVITE_CODE ?? ""

  await page.goto("/daftar")
  await page.getByLabel("Nama lengkap").fill("Test User")
  await page.getByLabel("Email").fill(email)
  await page.getByLabel(/Password/).fill("password1234")
  await page.getByLabel("Kode undangan").fill(inviteCode)
  await page.getByRole("button", { name: "Daftar" }).click()

  await expect(page).toHaveURL("/mulai")
  await page.getByLabel("Tinggi badan, cm").fill("175")
  await page.getByLabel("Berat awal, kg").fill("55")
  await page.getByLabel("Tanggal lahir").fill("2000-01-01")
  await page.getByRole("button", { name: "Lihat target" }).click()

  await expect(page).toHaveURL("/")

  // Test at 390px
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(page.getByRole("button", { name: /foto/i })).toBeVisible()
  await page.getByRole("button", { name: /foto/i }).click()
  // File input should be present (hidden but triggerable)
  const fileInput = page.locator('input[type="file"][accept="image/jpeg,image/png"]')
  await expect(fileInput).toBeAttached()

  // Test at 1280px
  await page.setViewportSize({ width: 1280, height: 720 })
  await expect(page.getByRole("button", { name: /foto/i })).toBeVisible()
  await page.getByRole("button", { name: /foto/i }).click()
  await expect(fileInput).toBeAttached()
})
