import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

const rootDir = path.dirname(fileURLToPath(import.meta.url));

function getOnnxRuntimeWebVersion(): string {
  try {
    const pkgPath = path.join(
      rootDir,
      'node_modules',
      'onnxruntime-web',
      'package.json'
    );
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8')) as {
      version?: string;
    };
    return pkg.version || '1.22.0';
  } catch {
    return '1.22.0';
  }
}

/**
 * Prevents Vite from copying the 26.8 MB ONNX Runtime WASM binary into dist/assets/
 * (which exceeds the 25 MiB single-file limit on static hosts like Cloudflare Pages).
 * Transformers.js automatically downloads and caches the WASM binary in Browser Cache Storage.
 */
function externalizeOnnxWasmToCdn(): Plugin {
  const ortVersion = getOnnxRuntimeWebVersion();
  const cdnBase = `https://cdn.jsdelivr.net/npm/onnxruntime-web@${ortVersion}/dist/`;
  const wasmUrlPattern =
    /new\s+URL\(\s*(['"])(ort-wasm[^'"]*\.wasm)\1\s*,\s*import\.meta\.url\s*\)/g;

  return {
    name: 'externalize-onnx-wasm-to-cdn',
    enforce: 'pre',
    transform(code, id) {
      if (
        !id.includes('onnxruntime-web') &&
        !id.includes('@huggingface/transformers')
      ) {
        return null;
      }
      if (!code.includes('ort-wasm')) return null;
      const transformed = code.replace(
        wasmUrlPattern,
        (_match, _quote, fileName) => `new URL(${JSON.stringify(cdnBase + fileName)})`
      );
      if (transformed === code) return null;
      return { code: transformed, map: null };
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [
      externalizeOnnxWasmToCdn(),
      react(),
      tailwindcss(),
      VitePWA({
        strategies: 'injectManifest',
        srcDir: 'src',
        filename: 'sw.ts',
        registerType: 'autoUpdate',
        includeAssets: [
          'apple-touch-icon.png',
          'icon.svg',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'pwa-maskable-512x512.png',
          'audio/al-hijr-9-husary.mp3',
          'fonts/amiri-regular.woff2',
          'fonts/amiri-bold.woff2',
          'fonts/amiri-quran.woff2',
        ],
        manifest: {
          id: '/',
          name: 'HAFALANKU',
          short_name: 'HAFALANKU',
          description: 'Aplikasi yang membantu anda memantau perkembangan hafalan quran sehari-hari.',
          theme_color: '#4A0E17',
          background_color: '#EAE0D0',
          display: 'standalone',
          orientation: 'portrait-primary',
          start_url: '/',
          scope: '/',
          icons: [
            {
              src: '/pwa-192x192.png?v=2',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png?v=2',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png?v=2',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        injectManifest: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2,json,mp3}'],
          globIgnores: ['assets/promo/**'],
          maximumFileSizeToCacheInBytes: 10 * 1024 * 1024,
        },
        devOptions: {
          enabled: process.env.DISABLE_HMR !== 'true',
          type: 'module',
        },
      }),
    ],
    worker: {
      format: 'es' as const,
      plugins: () => [externalizeOnnxWasmToCdn()],
    },
    build: {
      chunkSizeWarningLimit: 4500,
    },
    resolve: {
      alias: {
        '@': rootDir,
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
