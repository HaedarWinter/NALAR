const MAX_THUMBNAIL_BYTES = 28 * 1024
const MAX_SCAN_DATA_URL_BYTES = 2_400_000

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error("Gagal membaca gambar"))
    }
    img.src = url
  })
}

function drawResized(img: HTMLImageElement, maxDim: number): HTMLCanvasElement {
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1))
  const width = Math.max(1, Math.round(img.naturalWidth * scale))
  const height = Math.max(1, Math.round(img.naturalHeight * scale))
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Canvas tidak tersedia di browser ini")
  ctx.drawImage(img, 0, 0, width, height)
  return canvas
}

function dataUrlByteSize(dataUrl: string): number {
  const idx = dataUrl.indexOf(",")
  if (idx === -1) return 0
  const b64 = dataUrl.slice(idx + 1)
  return Math.floor((b64.length * 3) / 4)
}

export async function prepareMealPhoto(file: File): Promise<{
  scanDataUrl: string
  thumbnailDataUrl: string | null
}> {
  const img = await loadImage(file)

  let scanDataUrl = ""
  for (const dim of [1280, 960, 768]) {
    const scanCanvas = drawResized(img, dim)
    for (const q of [0.82, 0.68, 0.52]) {
      const candidate = scanCanvas.toDataURL("image/jpeg", q)
      if (candidate.length <= MAX_SCAN_DATA_URL_BYTES) {
        scanDataUrl = candidate
        break
      }
    }
    if (scanDataUrl) break
  }

  if (!scanDataUrl) {
    scanDataUrl = drawResized(img, 640).toDataURL("image/jpeg", 0.5)
  }

  const thumbCanvas = drawResized(img, 360)
  let thumbnailDataUrl: string | null = null
  for (const quality of [0.68, 0.5, 0.35, 0.22]) {
    const candidate = thumbCanvas.toDataURL("image/webp", quality)
    if (candidate.startsWith("data:image/webp;base64,") && dataUrlByteSize(candidate) <= MAX_THUMBNAIL_BYTES) {
      thumbnailDataUrl = candidate
      break
    }
  }

  return { scanDataUrl, thumbnailDataUrl }
}
