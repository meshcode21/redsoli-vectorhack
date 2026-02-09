'use client';
import React, { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Droplet, Search, Navigation, Loader2, AlertCircle } from 'lucide-react';
import { BLOOD_TYPES } from '@/lib/constants';

export default function DonorSearchForm() {
    const router = useRouter();
    const pathname = usePathname();
    const [radius, setRadius] = useState(5);
    const [bloodGroup, setBloodGroup] = useState("");
    const [isLocating, setIsLocating] = useState(false);
    const [coords, setCoords] = useState<{lat: number, lng: number} | null>(null);
    
    // Error state for validation
    const [error, setError] = useState<string | null>(null);

    const handleGeolocation = () => {
        setError(null); // Clear errors when trying to locate
        if (!navigator.geolocation) return alert("Geolocation not supported");
        
        setIsLocating(true);
        navigator.geolocation.getCurrentPosition(
            (position) => {
                setCoords({
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                });
                setIsLocating(false);
            },
            (error) => {
                setIsLocating(false);
                setError("Please allow location access to find donors near you.");
            }
        );
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        // --- VALIDATION LOGIC ---
        // bloodGroup can be "all" or a specific type, both are valid
        if (!bloodGroup) {
            setError("Please select a blood group.");
            return;
        }

        if (!coords) {
            setError("Please click 'Use My Current Location' so we know where to search.");
            return;
        }

        // If validation passes, redirect
        const params = new URLSearchParams({
            bloodGroup,
            radius: radius.toString(),
            lat: coords.lat.toString(),
            lng: coords.lng.toString()
        });

        router.push(`${pathname}/map?${params.toString()}`);
    };

    return (
        <form className="space-y-6" onSubmit={handleSubmit}>
            
            {/* Error Message Display */}
            {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl flex items-center gap-2 text-sm font-medium animate-in fade-in slide-in-from-top-1">
                    <AlertCircle size={18} />
                    {error}
                </div>
            )}

            {/* 1. Blood Group Selection */}
            <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Blood Group Required</label>
                <div className="relative">
                    <select 
                        value={bloodGroup}
                        onChange={(e) => {
                            setBloodGroup(e.target.value);
                            setError(null);
                        }}
                        className={`w-full appearance-none bg-gray-50 border rounded-xl px-4 py-3.5 focus:ring-2 focus:ring-red-500 outline-none transition-all cursor-pointer ${error && !bloodGroup ? 'border-red-500' : 'border-gray-200'}`}
                    >
                        <option value="" disabled hidden>Select Blood Type</option>
                        <option value="all">All Blood Types</option>
                        {BLOOD_TYPES.map((type) => (
                            <option key={type} value={type}>{type}</option>
                        ))}
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                        <Droplet size={18} />
                    </div>
                </div>
            </div>

            {/* 2. Radius Slider */}
            <div>
                <div className="flex justify-between mb-3">
                    <label className="text-sm font-bold text-gray-700 tracking-tight">Search Radius</label>
                    <span className="bg-red-50 text-red-600 text-xs font-bold px-2 py-1 rounded">{radius} km</span>
                </div>
                <input 
                    type="range" 
                    min="1" max="50" 
                    className="w-full h-2 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-red-600" 
                    value={radius}
                    onChange={(e) => setRadius(parseInt(e.target.value))}
                />
            </div>

            {/* 3. Current Location Button */}
            <button 
                type="button"
                onClick={handleGeolocation}
                disabled={isLocating}
                className={`w-full flex items-center justify-center gap-2 py-3 px-4 border-2 border-dashed rounded-xl transition-all font-semibold ${
                    coords 
                        ? 'border-green-500 text-green-600 bg-green-50' 
                        : (error && !coords ? 'border-red-400 text-red-600 bg-red-50' : 'border-gray-200 text-gray-500 hover:border-red-300 hover:text-red-600')
                }`}
            >
                {isLocating ? <Loader2 size={18} className="animate-spin" /> : <Navigation size={18} />}
                <span>{isLocating ? "Locating..." : coords ? "Location Captured ✓" : "Use My Current Location"}</span>
            </button>

            {/* Submit Button */}
            <button 
                type="submit"
                className="w-full bg-red-600 text-white py-4 rounded-2xl font-bold text-lg shadow-[0_10px_20px_rgba(220,38,38,0.2)] hover:bg-red-700 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-3 active:scale-95"
            >
                <Search size={22} strokeWidth={2.5} />
                Search Donor
            </button>
        </form>
    );
}