import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, (process as any).cwd(), '');
  return {
    plugins: [react()],
    define: {
      // API_KEY removed as it is not used
      // IMPORTANT: Strings must be JSON.stringified for Vite define to work correctly
      'process.env.EMAIL_SERVICE_ID': JSON.stringify("service_tfsa4a9"),
      'process.env.EMAIL_TEMPLATE_ID': JSON.stringify("template_osa9tfi"),
      'process.env.EMAIL_PUBLIC_KEY': JSON.stringify("AmMof3sY05_YHZzIn"),
    }
  }
})