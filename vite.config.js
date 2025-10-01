import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import javascriptObfuscator from "rollup-plugin-javascript-obfuscator";
import { babel } from '@rollup/plugin-babel';
// import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig(({mode}) => {
  const root = process.cwd();
  const env = loadEnv(mode, root);

  return {
    base: env.VITE_PUBLIC_PATH,
    root,
    define: {
      'process.env': env,
    },
    assetsInclude: ['**/*.glb'],
    optimizeDeps: {
      include: ["object-hash"],
    },
    plugins: [
      react(),
      babel({
        babelHelpers: 'bundled',
        exclude: 'node_modules/**',
        presets: [
          [
            '@babel/preset-env',
            {
              targets: 'defaults and supports es6-module',
              useBuiltIns: 'usage',
              corejs: 3
            }
          ]
        ],
        extensions: ['.js', '.jsx', '.ts', '.tsx']
      }),
      // VitePWA({
      //   registerType: 'autoUpdate',
      //   includeAssets: ['favicon.ico', 'apple-touch-icon.png'],
      //   manifest: {
      //     name: 'QtWorld-二次元',
      //     short_name: '二次元',
      //     start_url: '/wml',
      //     display: 'standalone',
      //     background_color: '#ffffff',
      //     theme_color: '#000000',
      //     icons: [
      //       {
      //         src: 'pwa-192x192.png',
      //         sizes: '192x192',
      //         type: 'image/png'
      //       },
      //       {
      //         src: 'pwa-512x512.png',
      //         sizes: '512x512',
      //         type: 'image/png'
      //       }
      //     ]
      //   },
      //   workbox: {
      //     globPatterns: ['**/*.{js,css,html,ico,png,svg,ts,tsx}'],
      //     maximumFileSizeToCacheInBytes: 10 * 1024 * 1024 // 10 MB
      //   }
      // })
    ],
    resolve: {
      alias: {
        '@': '/src'
      }
    },
    build: {
      minify: 'terser',
      terserOptions: {
        compress: {
          drop_console: true,
          drop_debugger: true
        },
        format: {
          comments: false
        }
      },
      rollupOptions: {
        plugins: [
          mode === 'production' && (javascriptObfuscator({
            compact: true,
            controlFlowFlattening: true,
            stringArray: true,
            stringArrayThreshold: 0.75,
          }))
        ].filter(Boolean)
      }
    },
    server: {
      // 允许访问的主机列表
      allowedHosts: [
        'ai.quantekeji.com',  // 添加被拦截的域名
        '.quantekeji.com',     // 可选：允许所有子域名
        'localhost',         // 本地开发
        '127.0.0.1'          // 本地环回地址
      ],
      // host: true, // 允许外部访问
      host: "0.0.0.0",
      port: Number(env.VITE_PORT),
      open: env.VITE_OPEN === "true",
      proxy: {
        "/wml/api": {
          target: 'http://192.168.3.9:3010',
          // target: 'https://ai.quantekeji.com/wml',
          changeOrigin: true,
          // ws: true,
          rewrite: path => path.replace(new RegExp(`^/wml/api`), ""),
          // https is require secure=false
          // ...(/^https:\/\//.test(env.VITE_API_URL) ? {secure: false} : {})
        },
        "/wml/gateway": {
          target: 'http://192.168.3.8:5000',
          changeOrigin: true,
          rewrite: path => path.replace(new RegExp(`^/wml/gateway`), ""),
        },
      },
      fs: {
        strict: false, // 允许访问项目外的文件（如 public 目录）
      },
    },
  }
})
