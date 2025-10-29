<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Spatie\Activitylog\Models\Activity;

class ActivityLogController extends Controller
{
    /**
     * Display a listing of activity logs.
     */
    public function index(Request $request)
    {
        abort_unless(auth()->user()?->can('activity-log.view'), 403);

        $query = Activity::query()
            ->with(['causer', 'subject'])
            ->latest();

        // Filter by log name
        if ($request->filled('log_name')) {
            $query->where('log_name', $request->log_name);
        }

        // Filter by description (event type)
        if ($request->filled('description')) {
            $query->where('description', $request->description);
        }

        // Filter by subject type (model)
        if ($request->filled('subject_type')) {
            $query->where('subject_type', $request->subject_type);
        }

        // Search by causer name or subject properties
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('properties', 'like', "%{$search}%")
                  ->orWhereHas('causer', function ($q) use ($search) {
                      $q->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
                  });
            });
        }

        // Filter by date range
        if ($request->filled('date_from')) {
            $query->whereDate('created_at', '>=', $request->date_from);
        }

        if ($request->filled('date_to')) {
            $query->whereDate('created_at', '<=', $request->date_to);
        }

        $activities = $query->paginate(50)->through(function ($activity) {
            return [
                'id' => $activity->id,
                'log_name' => $activity->log_name,
                'description' => $activity->description,
                'subject_type' => $activity->subject_type ? class_basename($activity->subject_type) : null,
                'subject_id' => $activity->subject_id,
                'causer_type' => $activity->causer_type ? class_basename($activity->causer_type) : null,
                'causer_id' => $activity->causer_id,
                'causer_name' => $activity->causer?->name ?? 'System',
                'causer_email' => $activity->causer?->email ?? null,
                'properties' => $activity->properties,
                'created_at' => $activity->created_at->format('Y-m-d H:i:s'),
                'created_at_human' => $activity->created_at->diffForHumans(),
            ];
        });

        // Get unique values for filters
        $logNames = Activity::select('log_name')->distinct()->pluck('log_name')->filter()->values()->toArray();
        $descriptions = Activity::select('description')->distinct()->pluck('description')->filter()->values()->toArray();
        $subjectTypes = Activity::select('subject_type')
            ->distinct()
            ->pluck('subject_type')
            ->filter()
            ->map(fn($type) => [
                'value' => $type,
                'label' => class_basename($type)
            ])
            ->values()
            ->toArray();

        return Inertia::render('Tenant/ActivityLogs/Index', [
            'activities' => $activities,
            'filters' => [
                'log_name' => $request->log_name,
                'description' => $request->description,
                'subject_type' => $request->subject_type,
                'search' => $request->search,
                'date_from' => $request->date_from,
                'date_to' => $request->date_to,
            ],
            'logNames' => $logNames,
            'descriptions' => $descriptions,
            'subjectTypes' => $subjectTypes,
        ]);
    }

    /**
     * Display the specified activity log.
     */
    public function show(Activity $activity)
    {
        abort_unless(auth()->user()?->can('activity-log.view'), 403);

        $activity->load(['causer', 'subject']);

        return Inertia::render('Tenant/ActivityLogs/Show', [
            'activity' => [
                'id' => $activity->id,
                'log_name' => $activity->log_name,
                'description' => $activity->description,
                'subject_type' => $activity->subject_type,
                'subject_id' => $activity->subject_id,
                'causer_type' => $activity->causer_type,
                'causer_id' => $activity->causer_id,
                'causer_name' => $activity->causer?->name ?? 'System',
                'causer_email' => $activity->causer?->email ?? null,
                'properties' => $activity->properties,
                'event' => $activity->event,
                'batch_uuid' => $activity->batch_uuid,
                'created_at' => $activity->created_at->format('Y-m-d H:i:s'),
                'created_at_human' => $activity->created_at->diffForHumans(),
                'updated_at' => $activity->updated_at->format('Y-m-d H:i:s'),
            ],
        ]);
    }

    /**
     * Export activity logs to various formats.
     */
    public function export(Request $request)
    {
        abort_unless(auth()->user()?->can('activity-log.export'), 403);

        // TODO: Implement export functionality using Spatie packages
        // This can export to Excel, CSV, PDF formats

        return redirect()
            ->back()
            ->with('info', __('Export functionality will be implemented soon'));
    }
}
