# Translatable Fields Pattern

## The Problem

When using Spatie Translatable, fields are stored as JSON objects in the database:

```json
{
  "name": {
    "en": "Electronics",
    "ar": "إلكترونيات"
  }
}
```

**React cannot render objects directly** - attempting to do so causes error:

```
Error: Objects are not valid as a React child (found: object with keys {en, ar})
```

## The Solution

Transform translatable fields **in the controller** based on usage:

### 1. For Display Pages (Index, Show)

Convert to **current locale string** for rendering:

```php
// ✅ CORRECT - Transform for display
public function index(Request $request)
{
    $companies = Company::paginate(15);

    $companies->getCollection()->transform(function ($company) {
        return [
            'id' => $company->id,
            'name' => $company->getTranslation('name', app()->getLocale()), // String
            'address' => $company->getTranslation('address', app()->getLocale()), // String
            'email' => $company->email,
            // ... other fields
        ];
    });

    return inertia('Companies/Index', [
        'companies' => $companies,
    ]);
}
```

### 2. For Edit/Create Forms

Keep as **objects** for LanguageTabsInput component:

```php
// ✅ CORRECT - Keep as objects for form
public function edit(Company $company)
{
    $companyData = [
        'id' => $company->id,
        'name' => $company->name, // Keep as object {en: "...", ar: "..."}
        'address' => $company->address, // Keep as object {en: "...", ar: "..."}
        'email' => $company->email,
    ];

    return inertia('Companies/Edit', [
        'company' => $companyData,
    ]);
}
```

### 3. For Dropdowns/Selects

Transform to **current locale string**:

```php
// ✅ CORRECT - Transform for dropdowns
$categories = Category::all()->map(function ($category) {
    return [
        'id' => $category->id,
        'name' => $category->getTranslation('name', app()->getLocale()), // String
    ];
});
```

## Common Mistakes

### ❌ WRONG - Passing raw model to Inertia

```php
// This will cause React error!
return inertia('Companies/Index', [
    'companies' => Company::paginate(15), // name field is object!
]);
```

### ❌ WRONG - Transforming for edit forms

```php
// This breaks LanguageTabsInput!
public function edit(Company $company)
{
    return inertia('Companies/Edit', [
        'company' => [
            'name' => $company->getTranslation('name', app()->getLocale()), // Should be object!
        ],
    ]);
}
```

## Quick Reference

| Use Case | Format | Method |
|----------|--------|--------|
| Table display | String | `getTranslation('name', app()->getLocale())` |
| Detail view | String | `getTranslation('name', app()->getLocale())` |
| Dropdown options | String | `getTranslation('name', app()->getLocale())` |
| Edit form | Object | `$model->name` (raw) |
| Create form | Object | Initialize with `initializeTranslatableField()` |

## Frontend Component Reference

### For Display (receives string)

```tsx
<div>{company.name}</div> // company.name is string
```

### For Forms (receives object)

```tsx
import { LanguageTabsInput } from '@/components/LanguageTabsInput';

<LanguageTabsInput
    label="Company Name"
    value={data.name} // data.name is {en: "...", ar: "..."}
    onChange={(value) => setData('name', value)}
/>
```

### Helper for Legacy Data

```tsx
const ensureTranslatable = (value: any): Record<string, string> => {
    if (typeof value === 'object' && value !== null) {
        return value;
    }
    // Convert legacy string to object
    const obj: Record<string, string> = {};
    languages.forEach((lang) => {
        obj[lang.code] = lang.is_default ? (value || '') : '';
    });
    return obj;
};
```

## Applied To

- ✅ `app/Http/Controllers/SuperAdmin/CompanyController.php`
  - `index()` - Transform to strings for table display
  - `show()` - Transform to strings for detail view
  - `edit()` - Keep as objects for LanguageTabsInput

- ✅ `app/Http/Controllers/Tenant/CategoryController.php`
  - `index()` - Transform to strings for table display
  - `create()` - Transform category list for dropdown
  - `show()` - Transform to strings for detail view
  - `edit()` - Keep as objects for LanguageTabsInput, transform category list for dropdown

## Testing

After making changes, always:

1. **Rebuild frontend**: `npm run build`
2. **Test display pages**: Verify no React errors when viewing lists/details
3. **Test edit forms**: Verify LanguageTabsInput shows all language tabs correctly
4. **Test submissions**: Verify data saves correctly as JSON objects

---

**Last Updated**: 2025-10-21

**Created By**: Claude (fixing React #31 error - objects cannot be rendered as children)
