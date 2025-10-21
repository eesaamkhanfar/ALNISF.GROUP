<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * Creates categories table with support for:
     * - Unlimited nesting levels (parent_id with self-reference)
     * - Multi-language support (name, description as JSON)
     * - Slug for SEO-friendly URLs
     * - Sorting and visibility control
     * - Metadata storage (JSON)
     */
    public function up(): void
    {
        Schema::create('categories', function (Blueprint $table) {
            $table->id();

            // Nested set - Parent category (null = root category)
            $table->foreignId('parent_id')->nullable()->constrained('categories')->onDelete('cascade');

            // Translatable fields (stored as JSON for multi-language support)
            $table->json('name'); // e.g., {"en": "Electronics", "ar": "إلكترونيات"}
            $table->json('description')->nullable(); // Translatable description

            // SEO and URL
            $table->string('slug')->unique(); // URL-friendly identifier
            $table->string('image')->nullable(); // Category image path

            // Hierarchy and display
            $table->integer('sort_order')->default(0); // For custom ordering
            $table->integer('level')->default(0); // Depth level (0 = root, 1 = child, etc.)

            // Status and visibility
            $table->boolean('is_active')->default(true);
            $table->boolean('is_featured')->default(false);

            // Metadata (flexible storage for additional data)
            $table->json('metadata')->nullable(); // Custom fields, icons, colors, etc.

            $table->timestamps();
            $table->softDeletes(); // Soft delete support

            // Indexes for performance
            $table->index('parent_id');
            $table->index('slug');
            $table->index('is_active');
            $table->index('sort_order');
            $table->index('level');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('categories');
    }
};
