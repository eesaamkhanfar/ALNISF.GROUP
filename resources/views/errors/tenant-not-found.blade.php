<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" @if(app()->getLocale() === 'ar') dir="rtl" @endif>
<head>
    <base href="/" />
    <title>{{ __('Company Not Found') }} - {{ config('app.name') }}</title>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <link rel="shortcut icon" href="{{ asset('media/logos/favicon.ico') }}" />

    <!-- Fonts -->
    <link rel="stylesheet" href="https://fonts.googleapis.com/css?family=Inter:300,400,500,600,700" />

    <!-- Metronic CSS -->
    <link href="{{ asset('build/assets/plugins/global/plugins.bundle.css') }}" rel="stylesheet" type="text/css" />
    <link href="{{ asset('build/assets/css/style.bundle.css') }}" rel="stylesheet" type="text/css" />
</head>

<body id="kt_body" class="app-blank bgi-size-cover bgi-position-center bgi-no-repeat">
    <!-- Background -->
    <style>
        body {
            background-image: url('{{ asset('media/auth/bg7.jpg') }}');
        }
        [data-bs-theme="dark"] body {
            background-image: url('{{ asset('media/auth/bg7-dark.jpg') }}');
        }
    </style>

    <!-- begin::Root -->
    <div class="d-flex flex-column flex-root" id="kt_app_root">
        <!-- begin::Authentication -->
        <div class="d-flex flex-column flex-center flex-column-fluid">
            <!-- begin::Content -->
            <div class="d-flex flex-column flex-center text-center p-10">
                <!-- begin::Wrapper -->
                <div class="card card-flush w-lg-650px py-5">
                    <div class="card-body py-15 py-lg-20">
                        <!-- begin::Title -->
                        <h1 class="fw-bolder fs-2hx text-gray-900 mb-4">
                            {{ __('Company Not Found') }}
                        </h1>
                        <!-- end::Title -->

                        <!-- begin::Text -->
                        <div class="fw-semibold fs-6 text-gray-500 mb-7">
                            {{ __('The company you are trying to access does not exist or has been removed.') }}
                        </div>
                        <!-- end::Text -->

                        <!-- begin::Domain Info -->
                        <div class="mb-10">
                            <div class="alert alert-dismissible bg-light-primary border border-primary border-dashed d-flex flex-column flex-sm-row p-5 mb-10">
                                <i class="ki-duotone ki-information fs-2hx text-primary me-4 mb-5 mb-sm-0">
                                    <span class="path1"></span>
                                    <span class="path2"></span>
                                    <span class="path3"></span>
                                </i>
                                <div class="d-flex flex-column pe-0 pe-sm-10">
                                    <h5 class="mb-1">{{ __('Requested Domain') }}</h5>
                                    <span class="text-gray-700 fw-bold">{{ $domain }}</span>
                                </div>
                            </div>
                        </div>
                        <!-- end::Domain Info -->

                        <!-- begin::Illustration -->
                        <div class="mb-11">
                            <img src="{{ asset('media/auth/404-error.png') }}" class="mw-100 mh-300px theme-light-show" alt="" />
                            <img src="{{ asset('media/auth/404-error-dark.png') }}" class="mw-100 mh-300px theme-dark-show" alt="" />
                        </div>
                        <!-- end::Illustration -->

                        <!-- begin::Suggestions -->
                        <div class="mb-10 text-start">
                            <h4 class="mb-5">{{ __('What you can do:') }}</h4>
                            <div class="d-flex flex-column gap-2">
                                <div class="d-flex align-items-center">
                                    <i class="ki-duotone ki-arrow-right fs-2 text-primary me-3">
                                        <span class="path1"></span>
                                        <span class="path2"></span>
                                    </i>
                                    <span class="text-gray-700">{{ __('Check if the domain name is spelled correctly') }}</span>
                                </div>
                                <div class="d-flex align-items-center">
                                    <i class="ki-duotone ki-arrow-right fs-2 text-primary me-3">
                                        <span class="path1"></span>
                                        <span class="path2"></span>
                                    </i>
                                    <span class="text-gray-700">{{ __('Verify the company subdomain with your administrator') }}</span>
                                </div>
                                <div class="d-flex align-items-center">
                                    <i class="ki-duotone ki-arrow-right fs-2 text-primary me-3">
                                        <span class="path1"></span>
                                        <span class="path2"></span>
                                    </i>
                                    <span class="text-gray-700">{{ __('Contact support if you believe this is an error') }}</span>
                                </div>
                            </div>
                        </div>
                        <!-- end::Suggestions -->

                        <!-- begin::Link -->
                        <div class="mb-0">
                            <a href="{{ config('app.url') }}" class="btn btn-sm btn-primary">
                                {{ __('Go to Main Site') }}
                            </a>
                        </div>
                        <!-- end::Link -->
                    </div>
                </div>
                <!-- end::Wrapper -->
            </div>
            <!-- end::Content -->
        </div>
        <!-- end::Authentication -->
    </div>
    <!-- end::Root -->

    <!-- Metronic JS -->
    <script src="{{ asset('build/assets/plugins/global/plugins.bundle.js') }}"></script>
    <script src="{{ asset('build/assets/js/scripts.bundle.js') }}"></script>
</body>
</html>
