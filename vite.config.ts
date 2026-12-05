import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    // Optional: forward /llm/* to a model server that doesn't send CORS headers (e.g. one on your LAN),
    // so the browser sees a same-origin request. Set LLM_PROXY_TARGET=http://host:port in .env.local or
    // the environment, then use http://<this-app's-address>/llm/v1 as the endpoint. Dev/preview server only.
    const proxyTarget = process.env.LLM_PROXY_TARGET || loadEnv(mode, '.', 'LLM_').LLM_PROXY_TARGET;
    const proxy = proxyTarget
      ? { '/llm': { target: proxyTarget, changeOrigin: true, rewrite: (p: string) => p.replace(/^\/llm/, '') } }
      : undefined;
    return {
      // Relative asset paths so the build works from any sub-path (e.g. GitHub Pages /safety-smeacs/) or a domain root.
      base: './',
      server: {
        port: 3000,
        host: '0.0.0.0',
        proxy,
      },
      preview: {
        proxy,
      },
      plugins: [react()],
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
