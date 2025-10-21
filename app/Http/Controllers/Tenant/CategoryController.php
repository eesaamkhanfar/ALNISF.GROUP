<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Enums\PermissionEnum;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * Category Controller - Tenant-scoped category management
 *
 * Features:
 * - Full CRUD operations with permission checks
 * - Multi-language support (name, description)
 * - Nested category management
 * - Activity logging (automatic via model)
 * - Soft deletes
 * - Auto-generated slugs (via Spatie Sluggable)
 *
 * Permissions (using PermissionEnum - NO magic strings):
 * - VIEW_CATEGORIES: Can view categories
 * - CREATE_CATEGORIES: Can create new categories
 * - EDIT_CATEGORIES: Can edit existing categories
 * - DELETE_CATEGORIES: Can delete categories
 */
class CategoryController extends Controller
{
    /**
     * Apply permission middleware to all routes
     */
    public function __construct()
    {
        $this->middleware('permission:' . PermissionEnum::VIEW_CATEGORIES->value)->only(['index', 'show']);
        $this->middleware('permission:' . PermissionEnum::CREATE_CATEGORIES->value)->only(['create', 'store']);
        $this->middleware('permission:' . PermissionEnum::EDIT_CATEGORIES->value)->only(['edit', 'update']);
        $this->middleware('permission:' . PermissionEnum::DELETE_CATEGORIES->value)->only(['destroy']);
    }

    /**
     * Display a listing of categories
     */
    public function index(Request $request)
    {
        $query = Category::with('parent', 'children')
            ->withCount('children')
            ->latest();

        // Filter: Only root categories or all?
        if ($request->filled('root_only') && $request->root_only) {
            $query->roots();
        }

        // Filter: Active only
        if ($request->filled('active_only') && $request->active_only) {
            $query->active();
        }

        // Filter: By parent category
        if ($request->filled('parent_id')) {
            $query->where('parent_id', $request->parent_id);
        }

        // Filter: By level
        if ($request->filled('level')) {
            $query->atLevel((int)$request->level);
        }

        // Search functionality
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('slug', 'like', "%{$search}%");
            });
        }

        // Sort
        if ($request->filled('sort')) {
            $query->ordered();
        }

        $categories = $query->paginate(15)->withQueryString();

        // Transform translatable fields to current locale values for frontend
        $categories->getCollection()->transform(function ($category) {
            return [
                'id' => $category->id,
                'name' => $category->getTranslation('name', app()->getLocale()),
                'description' => $category->getTranslation('description', app()->getLocale()),
                'slug' => $category->slug,
                'parent_id' => $category->parent_id,
                'level' => $category->level,
                'sort_order' => $category->sort_order,
                'is_active' => $category->is_active,
                'is_featured' => $category->is_featured,
                'children_count' => $category->children_count,
                'created_at' => $category->created_at->format('Y-m-d H:i'),
                'parent' => $category->parent ? [
                    'id' => $category->parent->id,
                    'name' => $category->parent->getTranslation('name', app()->getLocale()),
                ] : null,
            ];
        });

        // Transform root categories for dropdown
        $rootCategories = Category::roots()->active()->ordered()->get(['id', 'name'])->map(function ($category) {
            return [
                'id' => $category->id,
                'name' => $category->getTranslation('name', app()->getLocale()),
            ];
        });

        return inertia('Tenant/Categories/Index', [
            'categories' => $categories,
            'filters' => $request->only(['search', 'root_only', 'active_only', 'parent_id', 'level', 'sort']),
            'rootCategories' => $rootCategories,
        ]);
    }

    /**
     * Show the form for creating a new category
     */
    public function create(Request $request)
    {
        // Get all categories for parent selection - transform for dropdown
        $categories = Category::active()
            ->ordered()
            ->get(['id', 'name', 'level', 'parent_id'])
            ->map(function ($category) {
                return [
                    'id' => $category->id,
                    'name' => $category->getTranslation('name', app()->getLocale()),
                ];
            });

        // If parent_id is provided in query string, pre-select it
        $parentId = $request->query('parent_id');

        return inertia('Tenant/Categories/Create', [
            'categories' => $categories,
            'parentId' => $parentId,
        ]);
    }

    /**
     * Store a newly created category
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'array'], // Translatable field
            'name.*' => ['required', 'string', 'max:255'], // Each translation
            'description' => ['nullable', 'array'], // Translatable field
            'description.*' => ['nullable', 'string', 'max:1000'],
            'parent_id' => ['nullable', 'exists:categories,id'],
            'image' => ['nullable', 'string', 'max:255'], // Image path/URL
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['required', 'boolean'],
            'is_featured' => ['nullable', 'boolean'],
            'metadata' => ['nullable', 'array'], // Custom metadata
        ]);

        // Create category (slug will be auto-generated, level will be auto-calculated)
        $category = Category::create($validated);

        // Activity log is automatic via LogsActivity trait

        return redirect()
            ->route('tenant.categories.index')
            ->with('success', __('tenant.category_created'));
    }

    /**
     * Display the specified category with full tree info
     */
    public function show(Category $category)
    {
        $category->load('parent', 'children', 'activeChildren');

        // Transform category for display
        $categoryData = [
            'id' => $category->id,
            'name' => $category->getTranslation('name', app()->getLocale()),
            'description' => $category->getTranslation('description', app()->getLocale()),
            'slug' => $category->slug,
            'parent_id' => $category->parent_id,
            'level' => $category->level,
            'sort_order' => $category->sort_order,
            'is_active' => $category->is_active,
            'is_featured' => $category->is_featured,
            'created_at' => $category->created_at->format('Y-m-d H:i'),
            'updated_at' => $category->updated_at->format('Y-m-d H:i'),
            'parent' => $category->parent ? [
                'id' => $category->parent->id,
                'name' => $category->parent->getTranslation('name', app()->getLocale()),
            ] : null,
            'children' => $category->children->map(fn($child) => [
                'id' => $child->id,
                'name' => $child->getTranslation('name', app()->getLocale()),
            ]),
        ];

        return inertia('Tenant/Categories/Show', [
            'category' => $categoryData,
            'breadcrumb' => $category->breadcrumb(),
            // Useful info
            'isRoot' => $category->isRoot(),
            'isLeaf' => $category->isLeaf(),
            'hasChildren' => $category->hasChildren(),
        ]);
    }

    /**
     * Show the form for editing the specified category
     */
    public function edit(Category $category)
    {
        // Get all categories for parent selection (excluding this category and its descendants)
        $excludedIds = $category->descendants()->pluck('id')->push($category->id)->toArray();

        $categories = Category::active()
            ->whereNotIn('id', $excludedIds)
            ->ordered()
            ->get(['id', 'name', 'level', 'parent_id'])
            ->map(function ($cat) {
                return [
                    'id' => $cat->id,
                    'name' => $cat->getTranslation('name', app()->getLocale()),
                ];
            });

        // Keep category translatable fields as objects for LanguageTabsInput component
        $categoryData = [
            'id' => $category->id,
            'name' => $category->name, // Keep as object {en: "...", ar: "..."}
            'description' => $category->description, // Keep as object {en: "...", ar: "..."}
            'parent_id' => $category->parent_id,
            'slug' => $category->slug,
            'sort_order' => $category->sort_order,
            'is_active' => $category->is_active,
            'is_featured' => $category->is_featured,
        ];

        return inertia('Tenant/Categories/Edit', [
            'category' => $categoryData,
            'categories' => $categories,
        ]);
    }

    /**
     * Update the specified category
     */
    public function update(Request $request, Category $category)
    {
        $validated = $request->validate([
            'name' => ['required', 'array'], // Translatable field
            'name.*' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'array'],
            'description.*' => ['nullable', 'string', 'max:1000'],
            'parent_id' => [
                'nullable',
                'exists:categories,id',
                // Prevent setting parent to itself or its descendants
                function ($attribute, $value, $fail) use ($category) {
                    if ($value == $category->id) {
                        $fail('A category cannot be its own parent.');
                    }
                    if ($value && $category->descendants()->pluck('id')->contains($value)) {
                        $fail('Cannot set a descendant as parent.');
                    }
                },
            ],
            'image' => ['nullable', 'string', 'max:255'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['required', 'boolean'],
            'is_featured' => ['nullable', 'boolean'],
            'metadata' => ['nullable', 'array'],
        ]);

        // Update category (level will be recalculated if parent changed)
        $category->update($validated);

        // Activity log is automatic via LogsActivity trait

        return redirect()
            ->route('tenant.categories.index')
            ->with('success', __('tenant.category_updated'));
    }

    /**
     * Remove the specified category (soft delete)
     */
    public function destroy(Category $category)
    {
        // Check if category has children
        if ($category->hasChildren()) {
            return back()->with('error', __('tenant.category_has_children'));
        }

        // Soft delete (can be restored later)
        $category->delete();

        // Activity log is automatic via LogsActivity trait

        return redirect()
            ->route('tenant.categories.index')
            ->with('success', __('tenant.category_deleted'));
    }

    /**
     * Move category to a different parent (AJAX endpoint)
     */
    public function move(Request $request, Category $category)
    {
        $this->authorize(PermissionEnum::EDIT_CATEGORIES->value);

        $validated = $request->validate([
            'new_parent_id' => ['nullable', 'exists:categories,id'],
        ]);

        $success = $category->moveTo($validated['new_parent_id'] ?? null);

        if (!$success) {
            return response()->json([
                'success' => false,
                'message' => __('tenant.category_move_failed'),
            ], 422);
        }

        return response()->json([
            'success' => true,
            'message' => __('tenant.category_moved'),
            'category' => $category->fresh(),
        ]);
    }

    /**
     * Get category tree (AJAX endpoint for hierarchical displays)
     */
    public function tree(Request $request)
    {
        $this->authorize(PermissionEnum::VIEW_CATEGORIES->value);

        $includeInactive = $request->boolean('include_inactive', false);

        $query = Category::roots()->ordered();

        if (!$includeInactive) {
            $query->active();
        }

        $tree = $query->get()->map(fn($category) => $category->toTree());

        return response()->json([
            'tree' => $tree,
        ]);
    }

    /**
     * Toggle category active status (AJAX endpoint)
     */
    public function toggleActive(Category $category)
    {
        $this->authorize(PermissionEnum::EDIT_CATEGORIES->value);

        $category->update([
            'is_active' => !$category->is_active,
        ]);

        return response()->json([
            'success' => true,
            'is_active' => $category->is_active,
            'message' => __('tenant.category_status_updated'),
        ]);
    }

    /**
     * Toggle category featured status (AJAX endpoint)
     */
    public function toggleFeatured(Category $category)
    {
        $this->authorize(PermissionEnum::EDIT_CATEGORIES->value);

        $category->update([
            'is_featured' => !$category->is_featured,
        ]);

        return response()->json([
            'success' => true,
            'is_featured' => $category->is_featured,
            'message' => __('tenant.category_status_updated'),
        ]);
    }
}
