import { router } from '@inertiajs/react';

interface LogExportParams {
    module: string;
    format: 'pdf' | 'excel' | 'csv';
    recordCount: number;
    filters?: Record<string, any>;
}

/**
 * Centralized export logging utility.
 *
 * Call this function after any export action to automatically log it to activity logs.
 * Works for all modules (companies, users, activity logs, etc.)
 *
 * @example
 * // In your export function:
 * exportToPDF({ ... });
 * logExport({
 *   module: 'companies',
 *   format: 'pdf',
 *   recordCount: companies.length,
 *   filters: { status: 'active', search: 'test' }
 * });
 */
export const logExport = async (params: LogExportParams): Promise<void> => {
    try {
        await fetch('/log-export', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
            },
            body: JSON.stringify({
                module: params.module,
                format: params.format,
                record_count: params.recordCount,
                filters: params.filters || {},
            }),
        });
    } catch (error) {
        // Silent fail - don't interrupt user's export experience
        console.error('Failed to log export:', error);
    }
};
