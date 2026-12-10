import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The site is served from https://george-1598.github.io/carla-birthday/
export default defineConfig({
  base: '/carla-birthday/',
  plugins: [react()],
});
