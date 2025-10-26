import { wayfinder } from '@laravel/vite-plugin-wayfinder';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import laravel from 'laravel-vite-plugin';
import { defineConfig } from 'vite';
import { copyFileSync, mkdirSync, readdirSync, statSync } from 'fs';
import { join, resolve } from 'path';

// Plugin to copy media files after build
function copyMediaPlugin() {
    return {
        name: 'copy-media',
        closeBundle() {
            const sourceDir = 'public/media';
            const targetDir = 'public/build/media';

            function copyRecursive(src: string, dest: string) {
                try {
                    mkdirSync(dest, { recursive: true });
                    const entries = readdirSync(src);

                    for (const entry of entries) {
                        const srcPath = join(src, entry);
                        const destPath = join(dest, entry);

                        if (statSync(srcPath).isDirectory()) {
                            copyRecursive(srcPath, destPath);
                        } else {
                            copyFileSync(srcPath, destPath);
                        }
                    }
                    console.log(`✓ Copied media files from ${src} to ${dest}`);
                } catch (error) {
                    console.error(`Failed to copy media files:`, error);
                }
            }

            copyRecursive(sourceDir, targetDir);
        }
    };
}

export default defineConfig({
    plugins: [
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.tsx'],
            ssr: 'resources/js/ssr.tsx',
            refresh: true,
        }),
        react(),
        tailwindcss(),
        wayfinder({
            formVariants: true,
            domains: ['alnisf.group'], // Only generate routes for primary domain to avoid duplicates
        }),
        copyMediaPlugin(), // Copy media files after build
    ],
    resolve: {
        alias: {
            '@': resolve(__dirname, './resources/js'),
        },
    },
    esbuild: {
        jsx: 'automatic',
    },
});
