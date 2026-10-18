import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {VitePWA} from 'vite-plugin-pwa';
export default defineConfig({plugins:[react(),VitePWA({registerType:'prompt',injectRegister:false,workbox:{clientsClaim:true},includeAssets:['icon.svg'],manifest:{name:'Promille – lokal tracker',short_name:'Promille',description:'Privat promilleestimat og drikkelogg',theme_color:'#101c2b',background_color:'#101c2b',display:'standalone',start_url:'/',icons:[{src:'/icon.svg',sizes:'any',type:'image/svg+xml',purpose:'any maskable'}]}})]});
