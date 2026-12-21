import { defineConfig } from 'vite'
import { readFileSync } from 'node:fs'
const notices = readFileSync(new URL('./docs/PEERJS-LICENSES.txt', import.meta.url), 'utf8')

export default defineConfig(({ isSsrBuild }) => ({
  base: './',
  plugins: [
    {
      name: 'network-licenses',
      transformIndexHtml(html) {
        return html.replace('</head>', () => '<!--\n' + notices + '\n-->\n</head>')
      },
    },
  ],
  build: {
    target: 'es2022',
    // The Node host serves dist/ directly. A second copy of each atlas and WAV
    // in build/server would add 26 MiB to every server distribution.
    copyPublicDir: !isSsrBuild,
    assetsInlineLimit: 0,
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
  server: { host: '127.0.0.1', port: 5173, strictPort: true },
}))
