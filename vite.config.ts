import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  const rootDir = import.meta.dirname;
  const publicAgentsDir = path.resolve(rootDir, 'public/agents');
  const availableAgentBanners = fs.existsSync(publicAgentsDir)
    ? fs
        .readdirSync(publicAgentsDir)
        .filter((file) => /\.(png|jpe?g|webp|svg)$/i.test(file))
        .map((file) => `/agents/${file}`)
    : [];

  return {
    base: process.env.VITE_BASE_PATH || './',
    define: {
      __AVAILABLE_AGENT_BANNERS__: JSON.stringify(availableAgentBanners),
    },
    build: {
      outDir: 'dist',
      assetsDir: 'assets',
      sourcemap: false,
      emptyOutDir: true,
      chunkSizeWarningLimit: 600,
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                debugName: 'app-vendor-split',
                name(moduleId) {
                  if (moduleId.includes('src/data/catalog.json')) {
                    return 'catalog-data';
                  }
                  if (
                    moduleId.includes('node_modules/react/') ||
                    moduleId.includes('node_modules/react-dom/') ||
                    moduleId.includes('node_modules/scheduler/')
                  ) {
                    return 'vendor-react';
                  }
                  if (
                    moduleId.includes('node_modules/lucide-react/') ||
                    moduleId.includes('node_modules/motion/') ||
                    moduleId.includes('node_modules/framer-motion/')
                  ) {
                    return 'vendor-ui';
                  }
                  if (moduleId.includes('node_modules/')) {
                    return 'vendor';
                  }
                  return null;
                },
              },
            ],
          },
        },
      },
    },
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(rootDir, 'dist');
          const srcAssets = path.resolve(rootDir, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(rootDir, '.'),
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
