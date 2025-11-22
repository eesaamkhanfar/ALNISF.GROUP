<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\Translatable\HasTranslations;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;
use Spatie\Sluggable\HasSlug;
use Spatie\Sluggable\SlugOptions;
use Spatie\MediaLibrary\HasMedia;
use Spatie\MediaLibrary\InteractsWithMedia;
use Spatie\MediaLibrary\MediaCollections\Models\Media;
use Spatie\Tags\HasTags;
use Spatie\ModelStatus\HasStatuses;

/**
 * Category Model - Multi-level nested categories
 *
 * Features:
 * - Unlimited nesting levels via parent_id
 * - Multi-language support (name, description)
 * - Activity logging for all changes
 * - Soft deletes
 * - SEO-friendly slugs
 * - Hierarchical relationships
 * - Media Library (images with auto-generated thumbnails)
 * - Tags (for flexible categorization)
 * - Statuses (for workflow management)
 *
 * Each tenant has their own isolated categories
 */
class Category extends Model implements HasMedia
{
    use HasFactory, SoftDeletes, HasTranslations, LogsActivity, HasSlug, InteractsWithMedia, HasTags, HasStatuses;

    /**
     * The attributes that are mass assignable.
     *
     * NOTE: 'image' removed - now handled by Spatie Media Library
     */
    protected $fillable = [
        'parent_id',
        'name',
        'description',
        'slug',
        'sort_order',
        'level',
        'is_active',
        'is_featured',
        'metadata',
    ];

    /**
     * The attributes that should be translatable.
     */
    public $translatable = ['name', 'description'];

    /**
     * The attributes that should be cast.
     */
    protected $casts = [
        'name' => 'array', // Translatable field - stored as JSON
        'description' => 'array', // Translatable field - stored as JSON
        'is_active' => 'boolean',
        'is_featured' => 'boolean',
        'metadata' => 'array',
        'sort_order' => 'integer',
        'level' => 'integer',
    ];

    /**
     * Activity log options
     */
    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logOnly(['name', 'parent_id', 'slug', 'is_active', 'is_featured', 'sort_order'])
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs();
    }

    /**
     * Slug options - Auto-generate SEO-friendly slugs
     * Generates slug from English name (fallback locale) for URL consistency
     */
    public function getSlugOptions(): SlugOptions
    {
        return SlugOptions::create()
            ->generateSlugsFrom(function () {
                // Use English (fallback locale) for URL-safe slugs
                return $this->getTranslation('name', config('app.fallback_locale'));
            })
            ->saveSlugsTo('slug');
    }

    /**
     * Register media collections for this model
     * Spatie Media Library configuration
     */
    public function registerMediaCollections(): void
    {
        // Main category image (single file only)
        $this->addMediaCollection('image')
            ->singleFile() // Only one main image allowed
            ->useFallbackUrl('/media/placeholders/category-placeholder.jpg')
            ->useFallbackPath(public_path('/media/placeholders/category-placeholder.jpg'))
            ->registerMediaConversions(function (Media $media) {
                $this->addMediaConversion('thumb')
                    ->width(150)
                    ->height(150)
                    ->sharpen(10)
                    ->nonQueued(); // Generate immediately

                $this->addMediaConversion('medium')
                    ->width(500)
                    ->height(500)
                    ->sharpen(10)
                    ->nonQueued();

                $this->addMediaConversion('large')
                    ->width(1200)
                    ->height(1200)
                    ->sharpen(10)
                    ->nonQueued();
            });

        // Gallery images (multiple files)
        $this->addMediaCollection('gallery')
            ->useFallbackUrl('/media/placeholders/gallery-placeholder.jpg')
            ->registerMediaConversions(function (Media $media) {
                $this->addMediaConversion('thumb')
                    ->width(150)
                    ->height(150)
                    ->sharpen(10);

                $this->addMediaConversion('medium')
                    ->width(800)
                    ->height(800)
                    ->sharpen(10);
            });

        // Banner/header images
        $this->addMediaCollection('banner')
            ->singleFile()
            ->registerMediaConversions(function (Media $media) {
                $this->addMediaConversion('desktop')
                    ->width(1920)
                    ->height(600)
                    ->sharpen(10);

                $this->addMediaConversion('mobile')
                    ->width(768)
                    ->height(400)
                    ->sharpen(10);
            });
    }

    /**
     * Boot the model.
     */
    protected static function boot()
    {
        parent::boot();

        // Auto-calculate level based on parent
        static::creating(function ($category) {
            if ($category->parent_id) {
                $parent = self::find($category->parent_id);
                $category->level = $parent ? $parent->level + 1 : 0;
            } else {
                $category->level = 0;
            }
        });

        // Update level when parent changes
        static::updating(function ($category) {
            if ($category->isDirty('parent_id')) {
                if ($category->parent_id) {
                    $parent = self::find($category->parent_id);
                    $category->level = $parent ? $parent->level + 1 : 0;
                } else {
                    $category->level = 0;
                }
            }
        });
    }

    // ========================================
    // RELATIONSHIPS
    // ========================================

    /**
     * Get the parent category.
     */
    public function parent(): BelongsTo
    {
        return $this->belongsTo(Category::class, 'parent_id');
    }

    /**
     * Get all child categories.
     */
    public function children(): HasMany
    {
        return $this->hasMany(Category::class, 'parent_id')
            ->orderBy('sort_order');
    }

    /**
     * Get all active child categories.
     */
    public function activeChildren(): HasMany
    {
        return $this->children()->where('is_active', true);
    }

    // ========================================
    // SCOPES
    // ========================================

    /**
     * Scope to get only root categories (no parent).
     */
    public function scopeRoots($query)
    {
        return $query->whereNull('parent_id');
    }

    /**
     * Scope to get only active categories.
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    /**
     * Scope to get only featured categories.
     */
    public function scopeFeatured($query)
    {
        return $query->where('is_featured', true);
    }

    /**
     * Scope to order by sort order.
     */
    public function scopeOrdered($query)
    {
        return $query->orderBy('sort_order')->orderBy('name');
    }

    /**
     * Scope to get categories at a specific level.
     */
    public function scopeAtLevel($query, int $level)
    {
        return $query->where('level', $level);
    }

    // ========================================
    // HELPER METHODS
    // ========================================

    /**
     * Check if this category has children.
     */
    public function hasChildren(): bool
    {
        return $this->children()->exists();
    }

    /**
     * Check if this is a root category.
     */
    public function isRoot(): bool
    {
        return $this->parent_id === null;
    }

    /**
     * Check if this is a leaf category (no children).
     */
    public function isLeaf(): bool
    {
        return !$this->hasChildren();
    }

    /**
     * Get all ancestors (parent, grandparent, etc.).
     *
     * @return \Illuminate\Support\Collection
     */
    public function ancestors()
    {
        $ancestors = collect();
        $parent = $this->parent;

        while ($parent) {
            $ancestors->push($parent);
            $parent = $parent->parent;
        }

        return $ancestors;
    }

    /**
     * Get all descendants (children, grandchildren, etc.).
     *
     * @return \Illuminate\Support\Collection
     */
    public function descendants()
    {
        $descendants = collect();

        foreach ($this->children as $child) {
            $descendants->push($child);
            $descendants = $descendants->merge($child->descendants());
        }

        return $descendants;
    }

    /**
     * Get breadcrumb path (from root to this category).
     *
     * @param string $separator
     * @return string
     */
    public function breadcrumb(string $separator = ' > '): string
    {
        $path = $this->ancestors()->reverse()->pluck('name')->toArray();
        $path[] = $this->name;

        return implode($separator, $path);
    }

    /**
     * Get the full hierarchical path (IDs).
     *
     * @return array
     */
    public function getPath(): array
    {
        $path = $this->ancestors()->reverse()->pluck('id')->toArray();
        $path[] = $this->id;

        return $path;
    }

    /**
     * Move this category to a new parent.
     *
     * @param int|null $newParentId
     * @return bool
     */
    public function moveTo(?int $newParentId): bool
    {
        // Prevent moving to itself or its own descendants
        if ($newParentId === $this->id) {
            return false;
        }

        if ($newParentId && $this->descendants()->pluck('id')->contains($newParentId)) {
            return false;
        }

        $this->parent_id = $newParentId;
        return $this->save();
    }

    /**
     * Get tree structure starting from this category.
     *
     * @return array
     */
    public function toTree(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'level' => $this->level,
            'is_active' => $this->is_active,
            'children' => $this->children->map(fn($child) => $child->toTree())->toArray(),
        ];
    }

    /**
     * Get all categories as a hierarchical tree.
     *
     * @return \Illuminate\Support\Collection
     */
    public static function getTree()
    {
        return self::roots()
            ->ordered()
            ->get()
            ->map(fn($category) => $category->toTree());
    }
}
