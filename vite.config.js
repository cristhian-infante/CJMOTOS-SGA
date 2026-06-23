import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';


export default defineConfig({
    plugins: [
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.tsx'],
            refresh: true,
        }),
        react(),
        tailwindcss(),
    ],
    server: {
        // /*agregado--*/
        // host: '0.0.0.0',  // Permite acceso desde la red
        // port: 5173,
        // https: false,
        // hmr: {
        //     host: '10.175.35.7',  // Tu IP local
        //     port: 5173,
        // },
        /*fin de agredado*/
        watch: {
            ignored: ['**/storage/framework/views/**'],
        },
    },
});
