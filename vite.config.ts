import { defineConfig } from 'vite'

export default defineConfig(({ isSsrBuild }) => ({
  base: './',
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
