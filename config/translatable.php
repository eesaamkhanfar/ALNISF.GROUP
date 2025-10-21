<?php

use App\Models\Language;

return [
    /*
     * Available languages for the application.
     * These are dynamically loaded from the database.
     * The Language model manages active locales.
     */
    'locales' => function () {
        try {
            return Language::active()
                ->pluck('native_name', 'code')
                ->toArray();
        } catch (\Exception $e) {
            // Fallback in case database is not available (e.g., during migrations)
            return [
                'en' => 'English',
                'ar' => 'العربية',
            ];
        }
    },

    /*
     * The default locale.
     * This will be used as a fallback when a translation is missing.
     * Dynamically determined from the Language model.
     */
    'fallback_locale' => function () {
        try {
            $defaultLang = Language::where('is_default', true)->first();
            return $defaultLang ? $defaultLang->code : 'en';
        } catch (\Exception $e) {
            return 'en';
        }
    },

    /*
     * If a translation has not been set for a given locale, use this locale instead.
     */
    'fallback_any_locale' => true,
];
