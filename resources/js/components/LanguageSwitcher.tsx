import { FC } from 'react';
import clsx from 'clsx';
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

export const LanguageSwitcher: FC = () => {
    const lang = useLang();
    const currentLanguage = languages.find((x) => x.lang === lang) || languages[0];

    const handleLanguageChange = (langCode: SupportedLang) => {
        if (langCode !== lang) {
            // setLanguage already handles both frontend and backend sync
            setLanguage(langCode);
        }
    };

    return (
        <div
            className='menu-item px-5'
            data-kt-menu-trigger='hover'
            data-kt-menu-placement='left-start'
            data-kt-menu-flip='bottom'
        >
            <a href='#' className='menu-link px-5'>
                <span className='menu-title position-relative'>
                    Language
                    <span className='fs-8 rounded bg-light px-3 py-2 position-absolute translate-middle-y top-50 end-0'>
                        {currentLanguage?.name}{' '}
                        <img
                            className='w-15px h-15px rounded-1 ms-2'
                            src={currentLanguage?.flag}
                            alt={currentLanguage?.name}
                        />
                    </span>
                </span>
            </a>

            <div className='menu-sub menu-sub-dropdown w-175px py-4'>
                {languages.map((l) => (
                    <div
                        className='menu-item px-3'
                        key={l.lang}
                        onClick={() => handleLanguageChange(l.lang)}
                    >
                        <a
                            href='#'
                            className={clsx('menu-link d-flex px-5', { active: l.lang === currentLanguage?.lang })}
                        >
                            <span className='symbol symbol-20px me-4'>
                                <img className='rounded-1' src={l.flag} alt={l.name} />
                            </span>
                            {l.name}
                        </a>
                    </div>
                ))}
            </div>
        </div>
    );
};
