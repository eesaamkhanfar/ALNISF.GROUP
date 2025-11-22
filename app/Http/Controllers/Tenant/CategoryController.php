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
 *
 * NOTE: Middleware is applied in routes/tenant.php for Laravel 12 compatibility
 */
class CategoryController extends Controller
{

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
                // Media Library - main image
                'image_url' => $category->getFirstMediaUrl('image', 'thumb'),
                'image_original_url' => $category->getFirstMediaUrl('image'),
                // Tags
                'tags' => $category->tags->pluck('name')->toArray(),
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
        // Get all categories for parent selection - transform for dropdown with hierarchy
        $categories = Category::active()
            ->ordered()
            ->get(['id', 'name', 'level', 'parent_id'])
            ->map(function ($category) {
                return [
                    'id' => $category->id,
                    'name' => $category->getTranslation('name', app()->getLocale()),
                    'level' => $category->level,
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
        // Get active languages for custom error messages
        $languages = \App\Models\Language::active()->get();
        $messages = [];
        foreach ($languages as $lang) {
            $messages["name.{$lang->code}.required"] = __('tenant.name_required_for_language', ['language' => $lang->native_name]);
            $messages["description.{$lang->code}.max"] = __('tenant.description_max_for_language', ['language' => $lang->native_name, 'max' => 1000]);
        }

        $validated = $request->validate([
            'name' => ['required', 'array'], // Translatable field
            'name.*' => ['required', 'string', 'max:255'], // Each translation
            'description' => ['nullable', 'array'], // Translatable field
            'description.*' => ['nullable', 'string', 'max:1000'],
            'parent_id' => ['nullable', 'exists:categories,id'],
            // Media Library file upload validation
            'image' => ['nullable', 'file', 'mimes:jpeg,jpg,png,gif,webp', 'max:5120'], // 5MB max
            'gallery' => ['nullable', 'array'],
            'gallery.*' => ['file', 'mimes:jpeg,jpg,png,gif,webp', 'max:5120'],
            'banner' => ['nullable', 'file', 'mimes:jpeg,jpg,png,gif,webp', 'max:10240'], // 10MB max
            'tags' => ['nullable', 'string'], // Tags as comma-separated string
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['required', 'boolean'],
            'is_featured' => ['nullable', 'boolean'],
            'metadata' => ['nullable', 'array'], // Custom metadata
        ], $messages);

        // Create category (slug will be auto-generated, level will be auto-calculated)
        $category = Category::create($validated);

        // Handle main image upload
        if ($request->hasFile('image')) {
            $category->addMedia($request->file('image'))
                ->toMediaCollection('image');
        }

        // Handle gallery images upload
        if ($request->hasFile('gallery')) {
            foreach ($request->file('gallery') as $galleryImage) {
                $category->addMedia($galleryImage)
                    ->toMediaCollection('gallery');
            }
        }

        // Handle banner image upload
        if ($request->hasFile('banner')) {
            $category->addMedia($request->file('banner'))
                ->toMediaCollection('banner');
        }

        // Handle tags (convert comma-separated string to array)
        if ($request->filled('tags')) {
            $tagsArray = array_map('trim', explode(',', $request->tags));
            $category->syncTags($tagsArray);
        }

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
                    'level' => $cat->level,
                ];
            });

        // Keep category translatable fields as objects for LanguageTabsInput component
        $categoryData = [
            'id' => $category->id,
            'name' => $category->getTranslations('name'), // Get all translations as object {en: "...", ar: "..."}
            'description' => $category->getTranslations('description'), // Get all translations as object {en: "...", ar: "..."}
            'parent_id' => $category->parent_id,
            'slug' => $category->slug,
            'sort_order' => $category->sort_order,
            'is_active' => $category->is_active,
            'is_featured' => $category->is_featured,
            'image_url' => $category->getFirstMediaUrl('image'),
            'banner_url' => $category->getFirstMediaUrl('banner'),
            'tags' => $category->tags->pluck('name')->toArray(),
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
        // Get active languages for custom error messages
        $languages = \App\Models\Language::active()->get();
        $messages = [];
        foreach ($languages as $lang) {
            $messages["name.{$lang->code}.required"] = __('tenant.name_required_for_language', ['language' => $lang->native_name]);
            $messages["description.{$lang->code}.max"] = __('tenant.description_max_for_language', ['language' => $lang->native_name, 'max' => 1000]);
        }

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
                        $fail(__('tenant.category_cannot_be_own_parent'));
                    }
                    if ($value && $category->descendants()->pluck('id')->contains($value)) {
                        $fail(__('tenant.cannot_set_descendant_as_parent'));
                    }
                },
            ],
            // Media Library file upload validation
            'image' => ['nullable', 'file', 'mimes:jpeg,jpg,png,gif,webp', 'max:5120'],
            'remove_image' => ['nullable', 'boolean'], // Flag to remove existing image
            'gallery' => ['nullable', 'array'],
            'gallery.*' => ['file', 'mimes:jpeg,jpg,png,gif,webp', 'max:5120'],
            'remove_gallery_ids' => ['nullable', 'array'], // IDs of gallery images to remove
            'remove_gallery_ids.*' => ['integer'],
            'banner' => ['nullable', 'file', 'mimes:jpeg,jpg,png,gif,webp', 'max:10240'],
            'remove_banner' => ['nullable', 'boolean'],
            'tags' => ['nullable', 'string'], // Tags as comma-separated string
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['required', 'boolean'],
            'is_featured' => ['nullable', 'boolean'],
            'metadata' => ['nullable', 'array'],
        ], $messages);

        // Update category (level will be recalculated if parent changed)
        $category->update($validated);

        // Handle image removal
        if ($request->boolean('remove_image')) {
            $category->clearMediaCollection('image');
        }

        // Handle main image upload (replaces existing)
        if ($request->hasFile('image')) {
            $category->addMedia($request->file('image'))
                ->toMediaCollection('image');
        }

        // Handle banner removal
        if ($request->boolean('remove_banner')) {
            $category->clearMediaCollection('banner');
        }

        // Handle banner upload (replaces existing)
        if ($request->hasFile('banner')) {
            $category->addMedia($request->file('banner'))
                ->toMediaCollection('banner');
        }

        // Handle gallery images removal
        if ($request->filled('remove_gallery_ids')) {
            foreach ($request->remove_gallery_ids as $mediaId) {
                $category->getMedia('gallery')->where('id', $mediaId)->first()?->delete();
            }
        }

        // Handle new gallery images upload (adds to existing)
        if ($request->hasFile('gallery')) {
            foreach ($request->file('gallery') as $galleryImage) {
                $category->addMedia($galleryImage)
                    ->toMediaCollection('gallery');
            }
        }

        // Handle tags (convert comma-separated string to array, sync replaces all tags)
        if ($request->filled('tags')) {
            $tagsArray = array_map('trim', explode(',', $request->tags));
            $category->syncTags($tagsArray);
        } elseif ($request->has('tags')) {
            // Empty string means remove all tags
            $category->detachTags($category->tags);
        }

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
     *
     * Permission check handled by route middleware
     */
    public function move(Request $request, Category $category)
    {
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
     *
     * Permission check handled by route middleware
     */
    public function tree(Request $request)
    {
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
     * Toggle category active status
     *
     * Permission check handled by route middleware
     */
    public function toggleActive(Category $category)
    {
        $category->update([
            'is_active' => !$category->is_active,
        ]);

        return redirect()
            ->back()
            ->with('success', __('tenant.category_status_updated'));
    }

    /**
     * Toggle category featured status
     *
     * Permission check handled by route middleware
     */
    public function toggleFeatured(Category $category)
    {
        $category->update([
            'is_featured' => !$category->is_featured,
        ]);

        return redirect()
            ->back()
            ->with('success', __('tenant.category_status_updated'));
    }
}
