import { FC } from 'react';
import { useLang, setLanguage, type SupportedLang } from '@/_metronic/i18n/Metronici18n';
import { toAbsoluteUrl } from '@/_metronic/helpers';

interface LanguageOption {
    lang: SupportedLang;
    name: string;
    flag: string;
}

const languages: LanguageOption[] = [
    { lang: 'en', name: 'English', flag: toAbsoluteUrl('media/flags/united-states.svg') },
    { lang: 'ar', name: 'العربية', flag: toAbsoluteUrl('media/flags/saudi-arabia.svg') },
];

/**
 * Standalone language switcher for use on pages without Metronic menu context (e.g., login page)
 * Uses simple buttons instead of dropdown menu
 */
export const StandaloneLanguageSwitcher: FC = () => {
    const lang = useLang();

    const handleLanguageChange = (langCode: SupportedLang) => {
        if (langCode !== lang) {
            setLanguage(langCode);
        }
    };

    return (
        <div className="d-flex gap-2">
            {languages.map((l) => (
                <button
                    key={l.lang}
                    type="button"
                    className={`btn btn-sm ${
                        l.lang === lang
                            ? 'btn-primary'
                            : 'btn-light btn-active-light-primary'
                    }`}
                    onClick={() => handleLanguageChange(l.lang)}
                >
                    <img
                        className="w-20px h-20px rounded-1 me-2"
                        src={l.flag}
                        alt={l.name}
                    />
                    {l.name}
                </button>
            ))}
        </div>
    );
};
