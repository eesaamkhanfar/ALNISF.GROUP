import { FC, useEffect, PropsWithChildren } from 'react';
import { usePage } from '@inertiajs/react';
import { Footer } from '../_metronic/layout/components/Footer';
import { HeaderWrapper } from '../_metronic/layout/components/header/HeaderWrapper';
import { ScrollTop } from '../_metronic/layout/components/ScrollTop';
import { Content } from '../_metronic/layout/components/Content';
import { PageDataProvider } from '../_metronic/layout/core';
import { themeModeSwitchHelper, useThemeMode } from '../_metronic/partials/layout/theme-mode/ThemeModeProvider';
import { MasterInit } from '../_metronic/layout/MasterInit';
import {
    DrawerComponent,
    MenuComponent,
    ScrollComponent,
    ScrollTopComponent,
    SwapperComponent,
    ToggleComponent
} from '../_metronic/assets/ts/components';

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

    useEffect(() => {
        themeModeSwitchHelper(mode);
    }, [mode]);

    return (
        <PageDataProvider>
            <MasterInit />
            <div className='page d-flex flex-row flex-column-fluid'>
                <div className='wrapper d-flex flex-column flex-row-fluid' id='kt_wrapper'>
                    {showHeader && <HeaderWrapper />}

                    <Content>
                        {children}
                    </Content>

                    {showFooter && <Footer />}
                </div>
            </div>

            <ScrollTop />
        </PageDataProvider>
    );
};

export { MetronicLayout };
