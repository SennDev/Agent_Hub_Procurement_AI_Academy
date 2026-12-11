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
                  if (moduleId.includes('src/data/prompts.json')) {
                    return 'prompts-data';
                  }
                  if (
                    moduleId.includes('src/data/agents.json') ||
                    moduleId.includes('src/data/catalog.json')
                  ) {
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
      // Copies src/assets into dist/ and injects precache asset list into dist/sw.js
      {
        name: 'copy-unbundled-src-assets-and-sw-precache',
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

          const swPath = path.resolve(distDir, 'sw.js');
          if (fs.existsSync(distDir) && fs.existsSync(swPath)) {
            const collected: string[] = ['./'];
            const allowedExt =
              /\.(html|webmanifest|js|css|woff2|png|svg|webp|ico)$/i;
            const onDemandLazyPrefix =
              /^assets\/(prompts-data|PromptLibrary|M365AccessView|AdminStudioPage|CommandPaletteModal|GuidedHelperModal|AgentDetailDrawer)-/i;
            const walk = (dir: string) => {
              for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
                const fullPath = path.join(dir, entry.name);
                if (entry.isDirectory()) {
                  if (entry.name === 'src') continue;
                  walk(fullPath);
                } else {
                  const rel = path
                    .relative(distDir, fullPath)
                    .split(path.sep)
                    .join('/');
                  if (rel === 'sw.js' || rel === '404.html') continue;
                  if (onDemandLazyPrefix.test(rel)) continue;
                  if (allowedExt.test(rel)) {
                    collected.push(`./${rel}`);
                  }
                }
              }
            };
            walk(distDir);
            collected.sort();

            const signature = collected
              .map((rel) => {
                if (rel === './') return rel;
                const fileStat = fs.statSync(path.join(distDir, rel.slice(2)));
                return `${rel}:${fileStat.size}`;
              })
              .join('|');
            let hash = 0;
            for (let i = 0; i < signature.length; i += 1) {
              hash = (hash * 31 + signature.charCodeAt(i)) >>> 0;
            }
            const cacheVersion = `v${hash.toString(36)}`;

            const swSource = fs
              .readFileSync(swPath, 'utf8')
              .replace("'__CACHE_VERSION__'", JSON.stringify(cacheVersion))
              .replace(
                /const PRECACHE_URLS = \[[\s\S]*?\];/,
                `const PRECACHE_URLS = ${JSON.stringify(collected, null, 2)};`
              );
            fs.writeFileSync(swPath, swSource, 'utf8');
          }
        },
      },
    ],
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(rootDir, '.'),
      },
    },
    optimizeDeps: {
      include: ['react', 'react-dom', 'motion/react', 'lucide-react'],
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
