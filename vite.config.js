import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const isDev = mode === "development";

  const getApiTarget = () => {
    if (env.VITE_API_URL) {
      return env.VITE_API_URL.replace("/api", "");
    }

    const port = env.VITE_API_PORT || "5000";
    return `http://127.0.0.1:${port}`;
  };

  return {
    plugins: [react(), tailwindcss()],

    define: {
      __DEV__: isDev,
      __VERSION__: JSON.stringify(env.npm_package_version || "1.0.0"),
    },

    server: {
      port: 3000,
      host: "127.0.0.1",
      open: false,
      cors: true,
      proxy: {
        "/api": {
          target: "http://127.0.0.1:5000",
          changeOrigin: true,
          secure: false,
          ws: true,
          rewrite: (path) => path.replace(/^\/api/, "/api"),
          configure: (proxy, options) => {
            proxy.on("error", (err, req, res) => {
              console.log("🔴 Proxy error:", err.message);
              if (res && !res.headersSent) {
                res.writeHead(500, {
                  "Content-Type": "application/json",
                });
                res.end(
                  JSON.stringify({
                    error: "Proxy Error",
                    message: "Backend server unavailable",
                    timestamp: new Date().toISOString(),
                  })
                );
              }
            });

            proxy.on("proxyReq", (proxyReq, req, res) => {
              if (isDev) {
                console.log(
                  "🔄 Proxying:",
                  req.method,
                  req.url,
                  "→",
                  proxyReq.getHeader("host")
                );
              }
            });

            proxy.on("proxyRes", (proxyRes, req, res) => {
              if (isDev && proxyRes.statusCode >= 400) {
                console.log(
                  "⚠️ Proxy response:",
                  req.method,
                  req.url,
                  "→",
                  proxyRes.statusCode
                );
              }
            });
          },
        },
        "/uploads": {
          target: "http://127.0.0.1:5000",
          changeOrigin: true,
          secure: false,
          rewrite: (path) => path.replace(/^\/uploads/, "/uploads"),
        },
      },
    },

    build: {
      outDir: "dist",
      sourcemap: !isDev,
      minify: isDev ? false : "terser",
      target: "es2015",
      cssCodeSplit: true,
      rollupOptions: {
        output: {
          manualChunks: {
            vendor: ["react", "react-dom"],
            router: ["react-router-dom"],
            utils: ["axios"],
            ui: ["@headlessui/react", "@heroicons/react"],
          },
          chunkFileNames: (chunkInfo) => {
            const facadeModuleId = chunkInfo.facadeModuleId
              ? chunkInfo.facadeModuleId.split("/").pop()
              : "chunk";
            return `js/${chunkInfo.name}-${facadeModuleId}-[hash].js`;
          },
          entryFileNames: "js/[name]-[hash].js",
          assetFileNames: (assetInfo) => {
            const info = assetInfo.name.split(".");
            const ext = info[info.length - 1];
            if (/\.(css)$/.test(assetInfo.name)) {
              return `css/[name]-[hash].${ext}`;
            }
            if (/\.(png|jpe?g|svg|gif|tiff|bmp|ico)$/i.test(assetInfo.name)) {
              return `images/[name]-[hash].${ext}`;
            }
            if (/\.(woff2?|eot|ttf|otf)$/i.test(assetInfo.name)) {
              return `fonts/[name]-[hash].${ext}`;
            }
            return `assets/[name]-[hash].${ext}`;
          },
        },
        external: isDev ? [] : [],
      },
      terserOptions: {
        compress: {
          drop_console: !isDev,
          drop_debugger: !isDev,
        },
      },
    },

    optimizeDeps: {
      include: [
        "react",
        "react-dom",
        "react-router-dom",
        "axios",
        "@headlessui/react",
        "@heroicons/react/24/outline",
        "@heroicons/react/24/solid",
      ],
      exclude: ["@vite/client", "@vite/env"],
    },

    preview: {
      port: 3000,
      host: true,
      cors: true,
    },

    css: {
      devSourcemap: isDev,
      postcss: {
        plugins: [],
      },
    },

    resolve: {
      alias: {
        "@": "/src",
        "@components": "/src/components",
        "@pages": "/src/pages",
        "@utils": "/src/utils",
        "@context": "/src/context",
        "@assets": "/src/assets",
      },
    },

    esbuild: {
      logOverride: { "this-is-undefined-in-esm": "silent" },
    },

    json: {
      stringify: true,
    },
  };
});
