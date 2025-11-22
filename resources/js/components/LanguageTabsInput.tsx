import { FC, useState, useMemo } from 'react';
import { useIntl } from 'react-intl';
import { usePage } from '@inertiajs/react';

export interface Language {
    id: number;
    code: string;
    name: string;
    native_name: string;
    flag_code: string | null;
    direction: 'ltr' | 'rtl';
    is_active: boolean;
    is_default: boolean;
    sort_order: number;
}

interface LanguageTabsInputProps {
    label: string;
    required?: boolean;
    value: Record<string, string>;
    onChange: (value: Record<string, string>) => void;
    error?: string | Record<string, any>; // Can be a string or object with per-language errors
    type?: 'text' | 'textarea';
    placeholder?: string;
    rows?: number;
    fieldName?: string; // e.g., 'name' to check for 'name.en', 'name.ar' errors
}

export const LanguageTabsInput: FC<LanguageTabsInputProps> = ({
    label,
    required = false,
    value,
    onChange,
    error,
    type = 'text',
    placeholder = '',
    rows = 3,
    fieldName,
}) => {
    const intl = useIntl();
    const { languages: rawLanguages, locale: currentLocale } = usePage<{ languages: Language[], locale: string }>().props;

    // Sort languages to show current locale first
    const languages = useMemo(() => {
        return [...rawLanguages].sort((a, b) => {
            if (a.code === currentLocale) return -1;
            if (b.code === currentLocale) return 1;
            return a.sort_order - b.sort_order;
        });
    }, [rawLanguages, currentLocale]);

    const [activeTab, setActiveTab] = useState<string>(currentLocale || languages[0]?.code || 'en');

    const handleInputChange = (locale: string, inputValue: string) => {
        onChange({
            ...value,
            [locale]: inputValue,
        });
    };

    // Get error for a specific language
    const getErrorForLanguage = (langCode: string): string | undefined => {
        if (!error) return undefined;

        // If error is a string, return it
        if (typeof error === 'string') return error;

        // If error is an object, check for language-specific errors
        // Laravel returns errors like: { "name.en": "message", "name.ar": "message" }
        if (fieldName && error[`${fieldName}.${langCode}`]) {
            return error[`${fieldName}.${langCode}`];
        }

        return undefined;
    };

    // Check if any language has an error
    const hasAnyError = (): boolean => {
        if (!error) return false;
        if (typeof error === 'string') return true;
        return languages.some(lang => getErrorForLanguage(lang.code));
    };

    return (
        <div className="fv-row mb-7">
            <label className={`fw-bold fs-6 mb-2 ${required ? 'required' : ''}`}>
                {label}
            </label>

            {/* Language Tabs */}
            <ul className="nav nav-tabs nav-line-tabs mb-3 fs-6">
                {languages.map((lang) => {
                    const langError = getErrorForLanguage(lang.code);
                    return (
                        <li className="nav-item" key={lang.code}>
                            <a
                                className={`nav-link ${activeTab === lang.code ? 'active' : ''} ${langError ? 'text-danger' : ''}`}
                                onClick={(e) => {
                                    e.preventDefault();
                                    setActiveTab(lang.code);
                                }}
                                href="#"
                            >
                                <span className="d-flex align-items-center">
                                    {lang.flag_code && (
                                        <span className={`fi fi-${lang.flag_code} me-2`}></span>
                                    )}
                                    {lang.native_name}
                                    {langError && (
                                        <span className="badge badge-circle badge-danger ms-2">!</span>
                                    )}
                                </span>
                            </a>
                        </li>
                    );
                })}
            </ul>

            {/* Language Content */}
            <div className="tab-content">
                {languages.map((lang) => {
                    const langError = getErrorForLanguage(lang.code);
                    return (
                        <div
                            className={`tab-pane fade ${activeTab === lang.code ? 'show active' : ''}`}
                            key={lang.code}
                        >
                            {type === 'textarea' ? (
                                <textarea
                                    className={`form-control form-control-solid ${langError ? 'is-invalid' : ''}`}
                                    placeholder={placeholder}
                                    value={value[lang.code] || ''}
                                    onChange={(e) => handleInputChange(lang.code, e.target.value)}
                                    rows={rows}
                                    dir={lang.direction}
                                />
                            ) : (
                                <input
                                    type="text"
                                    className={`form-control form-control-solid ${langError ? 'is-invalid' : ''}`}
                                    placeholder={placeholder}
                                    value={value[lang.code] || ''}
                                    onChange={(e) => handleInputChange(lang.code, e.target.value)}
                                    dir={lang.direction}
                                />
                            )}
                            {langError && (
                                <div className="invalid-feedback d-block">{langError}</div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
