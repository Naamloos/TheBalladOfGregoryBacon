import { defineConfig } from 'vite';

export default defineConfig({
  optimizeDeps: {
    exclude: ['@mintplex-labs/piper-tts-web', 'onnxruntime-web'],
  },
  worker: {
    format: 'es',
  },
});
