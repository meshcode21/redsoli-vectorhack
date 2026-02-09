import DonorSearchForm from '@/components/landing/donor-search-form'
import React from 'react'

export default function page() {
    return (
        <>
            {/* --- Hero Section --- */}
            <main className="relative overflow-hidden">
                {/* Background Decorative Circles */}
                <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/4 w-96 h-96 bg-red-50 rounded-full blur-3xl opacity-50" />
                <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/4 w-96 h-96 bg-red-50 rounded-full blur-3xl opacity-50" />

                <div className="max-w-7xl mx-auto px-6 py-12 md:py-24 grid lg:grid-cols-2 gap-12 items-center relative z-10">

                    {/* Hero Text */}
                    <div className="space-y-6 text-center lg:text-left">
                        <div className="inline-block px-4 py-1.5 bg-red-50 text-red-600 rounded-full text-sm font-bold tracking-wide uppercase">
                            Emergency Response Ready
                        </div>
                        <h1 className="text-5xl md:text-7xl font-black leading-tight text-gray-900">
                            Be a Hero in <br />
                            <span className="text-red-600">Someone&apos;s Story.</span>
                        </h1>
                        <p className="text-lg text-gray-600 max-w-lg mx-auto lg:mx-0 leading-relaxed">
                            Every drop counts. Connect with blood donors in your immediate area within seconds. Fast, free, and life-saving.
                        </p>

                        <div className="flex flex-wrap justify-center lg:justify-start gap-8 pt-4">
                            <div className="flex flex-col items-center lg:items-start">
                                <span className="text-2xl font-bold">2.4k+</span>
                                <span className="text-sm text-gray-500 font-medium uppercase">Active Donors</span>
                            </div>
                            <div className="w-px h-12 bg-gray-200 hidden sm:block" />
                            <div className="flex flex-col items-center lg:items-start">
                                <span className="text-2xl font-bold">150+</span>
                                <span className="text-sm text-gray-500 font-medium uppercase">Hospitals Connected</span>
                            </div>
                        </div>
                    </div>

                    {/* Hero Form Card */}
                    <div className="bg-white rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] p-8 border border-gray-100 max-w-md mx-auto w-full">
                        <div className="mb-8 text-center">
                            <h3 className="text-2xl font-bold">Find a Donor</h3>
                            <p className="text-gray-500 text-sm mt-1">Enter details to see real-time availability</p>
                        </div>

                        <DonorSearchForm />
                    </div>

                </div>
            </main>
        </>
    )
}
