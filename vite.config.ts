import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// GitHub Pages では https://<ユーザー名>.github.io/mobile-lang-trends/ に置くため、ビルド時だけ base を合わせる
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/mobile-lang-trends/' : '/',
  plugins: [tailwindcss()],
}))
