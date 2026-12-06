import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Le port 5173 correspond à CLIENT_URL dans server/.env (CORS).
export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
});
