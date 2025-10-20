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

interface TopbarLanguageSwitcherProps {
    toggleBtnClass?: string;
}

export const TopbarLanguageSwitcher: FC<TopbarLanguageSwitcherProps> = ({ toggleBtnClass }) => {
    const lang = useLang();
    const currentLanguage = languages.find((x) => x.lang === lang) || languages[0];

    const handleLanguageChange = (langCode: SupportedLang) => {
        if (langCode !== lang) {
            setLanguage(langCode);
        }
    };

    return (
        <>
            {/* begin::Toggle */}
            <div
                className={clsx('btn btn-icon btn-active-light-primary btn-custom', toggleBtnClass)}
                data-kt-menu-trigger='click'
                data-kt-menu-attach='parent'
                data-kt-menu-placement='bottom-end'
                data-kt-menu-flip='bottom'
            >
                <img
                    className='w-20px h-20px rounded-1'
                    src={currentLanguage?.flag}
                    alt={currentLanguage?.name}
                />
            </div>
            {/* end::Toggle */}

            {/* begin::Menu */}
            <div
                className='menu menu-sub menu-sub-dropdown menu-column menu-rounded menu-gray-800 menu-state-bg menu-state-primary fw-bold py-4 fs-6 w-200px'
                data-kt-menu='true'
            >
                {/* begin::Menu item */}
                <div className='menu-item px-3'>
                    <div className='menu-content d-flex align-items-center px-3'>
                        <div className='symbol symbol-50px me-5'>
                            <img alt='Logo' src={currentLanguage?.flag} />
                        </div>

                        <div className='d-flex flex-column'>
                            <div className='fw-bolder d-flex align-items-center fs-5'>
                                {currentLanguage?.name}
                            </div>
                            <span className='fw-bold text-muted text-hover-primary fs-7'>
                                Current Language
                            </span>
                        </div>
                    </div>
                </div>
                {/* end::Menu item */}

                {/* begin::Menu separator */}
                <div className='separator my-2'></div>
                {/* end::Menu separator */}

                {/* begin::Menu items */}
                {languages.map((l) => (
                    <div
                        className='menu-item px-5'
                        key={l.lang}
                        onClick={() => handleLanguageChange(l.lang)}
                    >
                        <a
                            href='#'
                            className={clsx('menu-link px-5', { active: l.lang === currentLanguage?.lang })}
                        >
                            <span className='symbol symbol-20px me-4'>
                                <img className='rounded-1' src={l.flag} alt={l.name} />
                            </span>
                            {l.name}
                        </a>
                    </div>
                ))}
                {/* end::Menu items */}
            </div>
            {/* end::Menu */}
        </>
    );
};
