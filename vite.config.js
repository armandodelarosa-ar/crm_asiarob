import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const production = 'https://ventascrm.desarrollotecnologicoar.com'

export default defineConfig(({ mode }) => ({
  server: { host: '127.0.0.1', proxy: { '/api': 'http://127.0.0.1:3100' } },
  plugins: [
    react(), tailwindcss(),
    {
      name: 'crm-local',
      apply: 'serve',
      config(config) {
        if (mode !== 'development' || (config.server?.port ?? 5173) !== 5173 ||
            loadEnv(mode, process.cwd(), 'CRM_').CRM_REAL !== 'yes') return
        config.server.strictPort = true
        config.server.proxy['/api'] = {
          target: production,
          changeOrigin: true,
          configure(proxy) {
            proxy.on('proxyReq', (out, req) => {
              if (['http://localhost:5173', 'http://127.0.0.1:5173'].includes(req.headers.origin))
                out.setHeader('Origin', production)
              out.removeHeader('cookie')
            })
          }
        }
        return { define: { 'import.meta.env.VITE_PUBLIC_CRM': '"yes"', 'import.meta.env.CRM_REAL': 'true' } }
      }
    }
  ]
}))
