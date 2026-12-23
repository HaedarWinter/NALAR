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
