import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages phục vụ tại https://<user>.github.io/<repo>/
  base: '/LapTrinhFE_CK/',
  plugins: [react()],
});
