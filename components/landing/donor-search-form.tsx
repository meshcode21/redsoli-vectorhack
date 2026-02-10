"use client";
import React, { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Search, AlertCircle } from "lucide-react";
import { BLOOD_TYPES } from "@/lib/constants";
import LocationSearch from "@/components/ui/location-search";

export default function DonorSearchForm() {
    const router = useRouter();
    const pathname = usePathname();
    const [radius, setRadius] = useState(5); // default radius in km
    const [selectedBloodTypes, setSelectedBloodTypes] = useState<string[]>([]);
    const [isLocating, setIsLocating] = useState(false);
    const [coords, setCoords] = useState<{ lat: number, lng: number } | null>(null);

  // Error state for validation
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // --- VALIDATION LOGIC ---
    // Blood type is optional: no selection means "all blood types"

    if (!coords) {
      setError(
        "Please click 'Use My Current Location' so we know where to search.",
      );
      return;
    }

    // If validation passes, redirect
    const params = new URLSearchParams({
      radius: radius.toString(),
      lat: coords.lat.toString(),
      lng: coords.lng.toString(),
    });

    if (selectedBloodTypes.length > 0) {
      params.set("bloodTypes", selectedBloodTypes.join(","));
    }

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

      {/* 1. Blood Group Selection (toggle pills, multi-select; none = all types) */}
      <div className="space-y-3">
        <label className="block text-sm font-bold text-gray-700 mb-2">
          Blood Type Required <span className="text-red-500">*</span>
        </label>
        <div className="flex flex-wrap gap-2">
          {BLOOD_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => {
                setSelectedBloodTypes((prev) =>
                  prev.includes(type)
                    ? prev.filter((t) => t !== type)
                    : [...prev, type],
                );
                setError(null);
              }}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                selectedBloodTypes.includes(type)
                  ? "bg-red-500 text-white shadow-md"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {type}
            </button>
          ))}
        </div>
        {selectedBloodTypes.length === 0 && (
          <p className="text-xs text-red-500">No filter = all blood types</p>
        )}
      </div>

      {/* 2. Radius Slider */}
      <div>
        <div className="flex justify-between mb-3">
          <label className="text-sm font-bold text-gray-700 tracking-tight">
            Search Radius <span className="text-red-500">*</span>
          </label>
          <span className="bg-red-50 text-red-600 text-xs font-bold px-2 py-1 rounded">
            {radius} km
          </span>
        </div>
        <input
          type="range"
          min="1"
          max="50"
          className="w-full h-2 accent-red-500 cursor-pointer"
          value={radius}
          onChange={(e) => setRadius(parseInt(e.target.value))}
        />
      </div>

      {/* 3. Location Search */}
      <LocationSearch
        value={coords}
        onChange={(newCoords) => {
          setCoords(newCoords);
          setError(null);
        }}
        label="Your Location"
        helperText="Search for your area or use GPS"
        placeholder="Search your area, e.g. Lakeside, Pokhara"
        hasError={!!error && !coords}
        id="search-location"
        required
      />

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
