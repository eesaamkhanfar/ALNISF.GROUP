<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * IMPORTANT: This is a TENANT migration - runs only on tenant databases
     *
     * Removes the 'image' column from categories table because we now use
     * Spatie Media Library for all file uploads. Images are stored in the
     * 'media' table with polymorphic relationships.
     */
    public function up(): void
    {
        Schema::table('categories', function (Blueprint $table) {
            // Remove image column - now using Spatie Media Library
            $table->dropColumn('image');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('categories', function (Blueprint $table) {
            // Restore image column if needed
            $table->string('image')->nullable()->after('slug');
        });
    }
};
