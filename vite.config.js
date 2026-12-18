// Configuration de Vite (l'outil qui lance et construit l'app)
// et du mode PWA (pour installer l'app sur l'écran d'accueil du téléphone).
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icone.svg', 'icone-192.png', 'icone-512.png'],
      manifest: {
        name: 'Suivi calories et sport',
        short_name: 'Mon suivi',
        description: 'Ton menu, tes calories et ton programme sportif, avec ta coach.',
        lang: 'fr',
        start_url: '/',
        display: 'standalone',
        background_color: '#FFF6FB',
        theme_color: '#FFF6FB',
        icons: [
          { src: 'icone-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icone-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icone-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
});
