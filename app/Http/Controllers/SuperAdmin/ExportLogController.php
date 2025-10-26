<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class ExportLogController extends Controller
{
    /**
     * Log any export action from any module.
     *
     * This centralized endpoint handles all export logging across the application.
     * No need to duplicate logging logic in every controller.
     */
    public function log(Request $request)
    {
        $validated = $request->validate([
            'module' => ['required', 'string', 'max:255'],
            'format' => ['required', 'string', 'in:pdf,excel,csv'],
            'record_count' => ['required', 'integer', 'min:0'],
            'filters' => ['nullable', 'array'],
        ]);

        activity('export')
            ->causedBy(auth('super_admin')->user() ?? auth()->user())
            ->withProperties([
                'module' => $validated['module'],
                'format' => strtoupper($validated['format']),
                'record_count' => $validated['record_count'],
                'filters' => $validated['filters'] ?? [],
                'exported_at' => now()->format('Y-m-d H:i:s'),
            ])
            ->log("Exported {$validated['module']} to " . strtoupper($validated['format']) . " ({$validated['record_count']} records)");

        return response()->json(['success' => true]);
    }
}
