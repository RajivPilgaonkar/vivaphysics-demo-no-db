import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import glsl from 'vite-plugin-glsl'
import glob from 'vite-plugin-glob';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
		react(),
		glsl(),
		glob()		
		],
  esbuild: {
    loader: "jsx",
    include: /src\/.*\.jsx?$/,
    // loader: "tsx",
    // include: /src\/.*\.[tj]sx?$/,
    exclude: [],
  },	
  server: {
    port: 3000 // change here
  },	
})
