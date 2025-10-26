import { FC, PropsWithChildren } from 'react';
import { ThemeModeProvider } from '../_metronic/partials/layout/theme-mode/ThemeModeProvider';
import { MetronicI18nProvider } from '../_metronic/i18n/Metronici18n';
import { I18nProvider } from '../_metronic/i18n/i18nProvider';
import { LayoutProvider } from '../_metronic/layout/core';
import { MasterInit } from '../_metronic/layout/MasterInit';

/**
 * Wraps the application with Metronic providers
 * MasterInit initializes all Metronic components once on app load
 */
const MetronicProvider: FC<PropsWithChildren> = ({ children }) => {
    return (
        <ThemeModeProvider>
            <LayoutProvider>
                <MetronicI18nProvider>
                    <I18nProvider>
                        <MasterInit />
                        {children}
                    </I18nProvider>
                </MetronicI18nProvider>
            </LayoutProvider>
        </ThemeModeProvider>
    );
};

export { MetronicProvider };
