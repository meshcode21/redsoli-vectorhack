"use client"

import { useState } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import dynamic from 'next/dynamic';
import { Search, MapPin } from 'lucide-react';
import { BLOOD_TYPES } from '@/lib/constants';
import type { Donor } from '@/types';

const DonorMap = dynamic(() => import('@/mapComponents/DonorMapWrapper'), {
  ssr: false,
  loading: () => <div className="h-full w-full flex items-center justify-center bg-gray-50">Loading Map...</div>
});


// dummy data for testing the map UI — in production this comes from the search API
const DUMMY_DONORS: Donor[] = [
  { 
    _id: "1a", 
    name: "John Doe",
    email: "sjdf@sdf.d",
    bloodType: "A+", 
    phone: "9800000001", 
    isAvailable: true, 
    lastDonationDate: "2023-12-01",
    location: { type: "Point", coordinates: [83.990, 28.215] } 
  },
  { 
    _id: "2", 
    name: "Sarah Smith",
    email: "sjdf@sdf.d", 
    bloodType: "B+", 
    phone: "9800000002", 
    isAvailable: true, 
    location: { type: "Point", coordinates: [83.980, 28.200] } 
  },
  { 
    _id: "3", 
    name: "Mike Ross", 
    bloodType: "O-", 
    phone: "9800000003",
    email: "sjdf@sdf.d", 
    isAvailable: false, 
    lastDonationDate: "2024-01-15",
    location: { type: "Point", coordinates: [83.975, 28.220] } 
  },
];

export default function MapPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  // 1. Local State (For the UI/Slider to feel responsive)
  const [bloodGroup, setBloodGroup] = useState(searchParams.get('bloodGroup') || '');
  const [radius, setRadius] = useState(parseInt(searchParams.get('radius') || '5'));

  // 2. Values from URL (This is what the Map actually uses)
  const lat = parseFloat(searchParams.get('lat') || '0');
  const lng = parseFloat(searchParams.get('lng') || '0');
  const urlRadius = parseInt(searchParams.get('radius') || '5');

  // 3. Update the Search (Updates URL)
  const handleUpdateSearch = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('bloodGroup', bloodGroup);
    params.set('radius', radius.toString());

    // Pushing the new URL triggers the ChangeView inside the Map
    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <div className="flex flex-col h-full overflow-hidden bg-white">

      <main className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-[380px] p-8 bg-white shadow-2xl z-20 flex flex-col gap-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Filters</h2>
            <p className="text-sm text-gray-500">Adjust your search parameters</p>
          </div>

          <div className="space-y-6">
            {/* Blood Group */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase text-gray-400 tracking-wider">Blood Group</label>
              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                className={`w-full appearance-none bg-gray-50 border rounded-xl px-4 py-3.5 focus:ring-2 focus:ring-red-500 outline-none transition-all cursor-pointer`}
              >
                {BLOOD_TYPES.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            {/* Radius Slider */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold uppercase text-gray-400 tracking-wider">Search Radius</label>
                <span className="text-sm font-black text-red-600 bg-red-50 px-3 py-1 rounded-full">{radius} km</span>
              </div>
              <input
                type="range"
                min="1" max="50"
                value={radius}
                onChange={(e) => setRadius(parseInt(e.target.value))}
                className="w-full h-2 accent-red-600 cursor-pointer"
              />
            </div>

            {/* Update Button */}
            <button
              onClick={handleUpdateSearch}
              className="w-full bg-red-500 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-red-700 transition-all shadow-lg shadow-red-200 active:scale-[0.98]"
            >
              <Search size={20} strokeWidth={3} /> Update Search
            </button>
          </div>

          <div className="mt-auto p-4 bg-gray-50 rounded-2xl border border-gray-100 flex items-start gap-3">
            <MapPin className="text-gray-400 shrink-0" size={18} />
            <p className="text-xs text-gray-500 leading-relaxed">
              Showing results near <br />
              <span className="font-mono font-bold text-gray-700">{lat.toFixed(4)}, {lng.toFixed(4)}</span>
            </p>
          </div>
        </aside>

        {/* Map Area */}
        <section className="flex-1 relative h-full">
          <DonorMap
            // This key is the secret sauce: it forces the map to 
            // re-initialize and trigger ChangeView when the URL updates.
            key={`map-${lat}-${lng}-${urlRadius}`}
            center={{ lat, lng }}
            radius={urlRadius}
            donors={DUMMY_DONORS}
          />
        </section>
      </main>
    </div>
  );
}