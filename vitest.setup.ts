import fs from "node:fs"
import path from "node:path"

export default function loadEnv() {
  const envPath = path.join(process.cwd(), ".env.local")
  if (fs.existsSync(envPath)) {
    const env = fs.readFileSync(envPath, "utf-8")
    env.split("\n").forEach((line) => {
      const match = line.match(/^([^=]+)=(.*)$/)
      if (match) process.env[match[1]] = match[2]
    })
  }
}
