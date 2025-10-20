import { Head } from '@inertiajs/react';

export default function Welcome() {
    return (
        <>
            <Head title="Welcome" />

            <div className="min-h-screen flex items-center justify-center bg-gray-100">
                <div className="max-w-2xl mx-auto text-center p-8">
                    <img src="/logo.svg" alt="Logo" className="h-32 mx-auto mb-8" />
                    <h1 className="text-4xl font-bold text-gray-900 mb-4">
                        Welcome to ALNISF Group
                    </h1>
                    <p className="text-xl text-gray-600 mb-8">
                        Enterprise Multi-Tenant Platform
                    </p>
                    <div className="flex gap-4 justify-center">
                        <a
                            href="https://admin.alnisf.group/login"
                            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                        >
                            Super Admin Login
                        </a>
                    </div>
                </div>
            </div>
        </>
    );
}
