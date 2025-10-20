<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Session;

class LocaleController extends Controller
{
    /**
     * Update the application locale
     */
    public function update(Request $request)
    {
        $request->validate([
            'locale' => ['required', 'string', 'in:en,ar'],
        ]);

        $locale = $request->input('locale');

        // Store locale in session
        Session::put('locale', $locale);

        // Also set it for the current request
        app()->setLocale($locale);

        return back();
    }
}
