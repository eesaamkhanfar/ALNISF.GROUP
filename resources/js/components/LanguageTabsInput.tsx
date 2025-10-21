import { FC, useState } from 'react';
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
    error?: string;
    type?: 'text' | 'textarea';
    placeholder?: string;
    rows?: number;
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
}) => {
    const intl = useIntl();
    const { languages } = usePage<{ languages: Language[] }>().props;

    const [activeTab, setActiveTab] = useState<string>(languages[0]?.code || 'en');

    const handleInputChange = (locale: string, inputValue: string) => {
        onChange({
            ...value,
            [locale]: inputValue,
        });
    };

    return (
        <div className="fv-row mb-7">
            <label className={`fw-bold fs-6 mb-2 ${required ? 'required' : ''}`}>
                {label}
            </label>

            {/* Language Tabs */}
            <ul className="nav nav-tabs nav-line-tabs mb-3 fs-6">
                {languages.map((lang) => (
                    <li className="nav-item" key={lang.code}>
                        <a
                            className={`nav-link ${activeTab === lang.code ? 'active' : ''}`}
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
                            </span>
                        </a>
                    </li>
                ))}
            </ul>

            {/* Language Content */}
            <div className="tab-content">
                {languages.map((lang) => (
                    <div
                        className={`tab-pane fade ${activeTab === lang.code ? 'show active' : ''}`}
                        key={lang.code}
                    >
                        {type === 'textarea' ? (
                            <textarea
                                className={`form-control form-control-solid ${error && !value[lang.code] ? 'is-invalid' : ''}`}
                                placeholder={placeholder}
                                value={value[lang.code] || ''}
                                onChange={(e) => handleInputChange(lang.code, e.target.value)}
                                rows={rows}
                                dir={lang.direction}
                            />
                        ) : (
                            <input
                                type="text"
                                className={`form-control form-control-solid ${error && !value[lang.code] ? 'is-invalid' : ''}`}
                                placeholder={placeholder}
                                value={value[lang.code] || ''}
                                onChange={(e) => handleInputChange(lang.code, e.target.value)}
                                dir={lang.direction}
                            />
                        )}
                    </div>
                ))}
            </div>

            {error && (
                <div className="invalid-feedback d-block">{error}</div>
            )}
        </div>
    );
};
