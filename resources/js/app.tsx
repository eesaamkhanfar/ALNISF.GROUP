// Metronic Styles - EXACT order from ui_dashboard/src/main.tsx
import './_metronic/assets/sass/style.react.scss';
import './_metronic/assets/fonticon/fonticon.css';
import './_metronic/assets/keenicons/duotone/style.css';
import './_metronic/assets/keenicons/outline/style.css';
import './_metronic/assets/keenicons/solid/style.css';
import './_metronic/assets/sass/style.scss';

// App CSS (keep this last to override Metronic if needed)
import '../css/app.css';

import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import { initializeTheme } from './hooks/use-appearance';
import { Chart, registerables } from 'chart.js';
import { MetronicProvider } from './layouts/MetronicProvider';
import ErrorBoundary from './components/ErrorBoundary';

// Register Chart.js components
Chart.register(...registerables);

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    resolve: (name) =>
        resolvePageComponent(
            `./pages/${name}.tsx`,
            import.meta.glob('./pages/**/*.tsx'),
        ),
    setup({ el, App, props }) {
        const root = createRoot(el);

        root.render(
            <ErrorBoundary>
                <MetronicProvider>
                    <App {...props} />
                </MetronicProvider>
            </ErrorBoundary>
        );
    },
    progress: {
        color: '#009ef7', // Metronic primary color
    },
});

// This will set light / dark mode on load...
initializeTheme();
