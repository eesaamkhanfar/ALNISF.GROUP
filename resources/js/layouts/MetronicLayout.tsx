import { FC, useEffect, PropsWithChildren } from 'react';
import { usePage } from '@inertiajs/react';
import { Footer } from '../_metronic/layout/components/Footer';
import { HeaderWrapper } from '../_metronic/layout/components/header/HeaderWrapper';
import { ScrollTop } from '../_metronic/layout/components/ScrollTop';
import { PageDataProvider } from '../_metronic/layout/core';
import { themeModeSwitchHelper, useThemeMode } from '../_metronic/partials/layout/theme-mode/ThemeModeProvider';
import {
    DrawerComponent,
    MenuComponent,
    ScrollComponent,
    ScrollTopComponent,
    SwapperComponent,
    ToggleComponent
} from '../_metronic/assets/ts/components';
import { FlashMessages } from '../components/FlashMessages';

interface MetronicLayoutProps extends PropsWithChildren {
    showHeader?: boolean;
    showFooter?: boolean;
}

const MetronicLayout: FC<MetronicLayoutProps> = ({
    children,
    showHeader = true,
    showFooter = true
}) => {
    const { mode } = useThemeMode();
    const page = usePage();

    // Reinitialize components on every page navigation
    useEffect(() => {
        setTimeout(() => {
            ToggleComponent.reinitialization();
            ScrollTopComponent.reinitialization();
            DrawerComponent.reinitialization();
            MenuComponent.reinitialization();
            ScrollComponent.reinitialization();
            SwapperComponent.reinitialization();
        }, 500);
    }, [page.url]);

    // Apply theme mode
    useEffect(() => {
        themeModeSwitchHelper(mode);
    }, [mode]);

    return (
        <PageDataProvider>
            <div className='page d-flex flex-row flex-column-fluid'>
                <div className='wrapper d-flex flex-column flex-row-fluid' id='kt_wrapper'>
                    {showHeader && <HeaderWrapper />}

                    {children}

                    {showFooter && <Footer />}
                </div>
            </div>

            <FlashMessages />
            <ScrollTop />
        </PageDataProvider>
    );
};

export { MetronicLayout };
