import { FC, PropsWithChildren } from 'react';
import { ThemeModeProvider } from '../_metronic/partials/layout/theme-mode/ThemeModeProvider';
import { MetronicI18nProvider } from '../_metronic/i18n/Metronici18n';
import { I18nProvider } from '../_metronic/i18n/i18nProvider';
import { LayoutProvider } from '../_metronic/layout/core';

/**
 * Wraps the application with Metronic providers
 */
const MetronicProvider: FC<PropsWithChildren> = ({ children }) => {
    return (
        <ThemeModeProvider>
            <LayoutProvider>
                <MetronicI18nProvider>
                    <I18nProvider>
                        {children}
                    </I18nProvider>
                </MetronicI18nProvider>
            </LayoutProvider>
        </ThemeModeProvider>
    );
};

export { MetronicProvider };
