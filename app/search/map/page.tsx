"use client";

import { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import { Search, MapPin, Loader2, Phone, Mail } from "lucide-react";
import { BLOOD_TYPES } from "@/lib/constants";
import { calculateDistance, getPlaceName } from "@/lib/geo";
import { toast } from "sonner";
import { useSession } from "next-auth/react";
import type { Donor } from "@/types";
// import { ScrollArea } from "@/components/ui/scroll-area";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import CallButton from "@/components/donor/CallButton";

const DonorMap = dynamic(() => import("@/mapComponents/DonorMapWrapper"), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full flex items-center justify-center bg-gray-50">
      Loading Map...
    </div>
  ),
});

interface DonorWithDistance {
  donor: Donor;
  distanceKm: number;
}

export default function MapPage() {
  const searchParams = useSearchParams();
  const { data: session, status } = useSession();
  const isAuthenticated = status === "authenticated";

  // Get initial values from URL params
  const initialLat = parseFloat(searchParams.get("lat") || "0");
  const initialLng = parseFloat(searchParams.get("lng") || "0");
  // Pre-selected blood types come from URL params:
  // - ?bloodTypes=A+,O- (comma-separated, multi-select)
  // - ?bloodTypes=A+ (single selection)
  const bloodTypesParam = searchParams.get("bloodTypes") || "";

  const initialSelectedBloodTypes: string[] = bloodTypesParam
    ? bloodTypesParam
        .split(",")
        .map((t) => t.trim())
        .filter((t) =>
          BLOOD_TYPES.includes(t as (typeof BLOOD_TYPES)[number]),
        )
    : [];
  const initialRadius = parseInt(searchParams.get("radius") || "10");

  // Location state
  const [center] = useState({ lat: initialLat, lng: initialLng });
  const [placeName, setPlaceName] = useState<string>("");

  // Filter state - pre-select blood types from URL
  const [selectedBloodTypes, setSelectedBloodTypes] = useState<string[]>(
    initialSelectedBloodTypes,
  );
  const [radius, setRadius] = useState(initialRadius); // km

  // Donors state
  const [donors, setDonors] = useState<Donor[]>([]);
  const [loadingDonors, setLoadingDonors] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  // Fetch place name when center changes
  useEffect(() => {
    if (center.lat === 0 && center.lng === 0) {
      setPlaceName("");
      return;
    }
    getPlaceName(center.lat, center.lng).then(setPlaceName);
  }, [center]);

  // Auto-search on mount if we have valid location from URL
  useEffect(() => {
    if (initialLat !== 0 || initialLng !== 0) {
      handleSearch();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Donors with precomputed distance from current center
  const donorsWithDistance: DonorWithDistance[] = useMemo(() => {
    if (center.lat === 0 && center.lng === 0) {
      return donors.map((donor) => ({
        donor,
        distanceKm: 0,
      }));
    }

    return donors
      .map((donor) => {
        const [lng, lat] = donor.location.coordinates;
        const distanceKm = calculateDistance(center.lat, center.lng, lat, lng);
        return { donor, distanceKm };
      })
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [donors, center]);

  // Sorted donors list (by distance)
  const sortedDonors = useMemo(
    () => donorsWithDistance.map((item) => item.donor),
    [donorsWithDistance],
  );

  // Toggle blood type selection
  const toggleBloodType = (type: string) => {
    setSelectedBloodTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type],
    );
  };

  // Search for donors
  const handleSearch = async () => {
    if (center.lat === 0 && center.lng === 0) {
      toast.error("Location not set");
      return;
    }

    setLoadingDonors(true);
    setHasSearched(true);

    try {
      // If blood types selected, search for each type; otherwise search all
      const bloodTypesToSearch =
        selectedBloodTypes.length > 0 ? selectedBloodTypes : [undefined];

      const allDonors: Donor[] = [];
      const seenIds = new Set<string>();

      for (const bloodType of bloodTypesToSearch) {
        const params = new URLSearchParams({
          lat: center.lat.toString(),
          lng: center.lng.toString(),
          radius: (radius * 1000).toString(), // convert km to meters
        });
        if (bloodType) params.set("bloodType", bloodType);

        const url = `/api/search?${params.toString()}`;
        console.log("Fetching URL:", url);

        const res = await fetch(url);
        if (res.ok) {
          const data = await res.json();
          if (data.donors && Array.isArray(data.donors)) {
            for (const donor of data.donors) {
              if (donor._id && !seenIds.has(donor._id)) {
                seenIds.add(donor._id);
                allDonors.push(donor);
              }
            }
          } else {
            console.warn(
              "Invalid API response: missing or invalid donors array",
              data,
            );
          }
        } else {
          const errorText = await res.text();
          console.error(
            `API error: ${res.status} ${res.statusText} for bloodType: ${bloodType}`,
            errorText,
          );
        }
      }

      setDonors(allDonors);
      if (allDonors.length === 0) {
        toast.info("No donors found matching your criteria");
      }
    } catch (error) {
      console.error("Search error:", error);
      toast.error("Failed to search for donors");
    } finally {
      setLoadingDonors(false);
    }
  };

  const hasValidLocation = center.lat !== 0 || center.lng !== 0;

  return (
    <div className="flex flex-col h-full overflow-hidden bg-white">
      <main className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-96 p-8 bg-white shadow-2xl z-20 flex flex-col gap-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Find Donors</h2>
            <p className="text-sm text-gray-500">
              Select blood types and radius
            </p>
          </div>

          {/* Blood Type Toggle Pills */}
          <div className="space-y-3">
            <label className="text-xs font-bold uppercase text-gray-400 tracking-wider">
              Blood Types
            </label>
            <div className="flex flex-wrap gap-2">
              {BLOOD_TYPES.map((type) => (
                <button
                  key={type}
                  onClick={() => toggleBloodType(type)}
                  className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${selectedBloodTypes.includes(type)
                    ? "bg-red-500 text-white shadow-md"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                >
                  {type}
                </button>
              ))}
            </div>
            {selectedBloodTypes.length === 0 && (
              <p className="text-xs text-gray-400">
                No filter = all blood types
              </p>
            )}
          </div>

          {/* Radius Slider */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold uppercase text-gray-400 tracking-wider">
                Search Radius
              </label>
              <span className="text-sm font-black text-red-600 bg-red-50 px-3 py-1 rounded-full">
                {radius} km
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="50"
              value={radius}
              onChange={(e) => setRadius(parseInt(e.target.value))}
              className="w-full h-2 accent-red-500 cursor-pointer"
            />
          </div>

          {/* Search Button */}
          <button
            onClick={handleSearch}
            disabled={loadingDonors || !hasValidLocation}
            className="w-full bg-red-500 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-red-600 transition-all shadow-lg shadow-red-200 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loadingDonors ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <>
                <Search size={20} strokeWidth={3} /> Search Donors
              </>
            )}
          </button>

          {/* Results Summary */}
          {hasSearched && (
            <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
              <p className="text-sm font-semibold text-gray-700">
                {sortedDonors.length} donor{sortedDonors.length !== 1 && "s"}{" "}
                found
              </p>
              {sortedDonors.length > 0 && (
                <p className="text-xs text-gray-500 mt-1">
                  Sorted by distance from your location
                </p>
              )}
            </div>
          )}

          {/* Location Info */}
          <div className="mt-auto p-4 bg-gray-50 rounded-2xl border border-gray-100 flex items-start gap-3">
            <MapPin className="text-gray-400 shrink-0" size={18} />
            <div className="text-xs text-gray-500 leading-relaxed">
              <span className="font-semibold text-gray-700">
                Search Location
              </span>
              <br />
              {hasValidLocation ? (
                <span>{placeName || "Loading location..."}</span>
              ) : (
                <span className="text-amber-600">Location not set</span>
              )}
            </div>
          </div>
        </aside>

        {/* Map Area */}
        <section className="flex-1 relative h-full">
          {hasValidLocation ? (
            <>
              <DonorMap
                key={`map-${center.lat}-${center.lng}-${radius}-${donors.length}`}
                center={center}
                radius={radius}
                donors={sortedDonors}
              />

              {/* Floating donors toasts on the right side of the map (each item free-floating, always visible) */}
              {sortedDonors.length > 0 && (
                <div className="pointer-events-none absolute top-4 right-4 z-9999 flex flex-col items-end space-y-2">
                  {donorsWithDistance.map(({ donor, distanceKm }) => (
                    <div
                      key={donor._id}
                      // href={`mailto:${donor.email}`}
                      className="pointer-events-auto group block w-full max-w-sm"
                    >
                      <Card className="overflow-hidden border-white/25 bg-white/30 text-xs text-gray-900 shadow-xl backdrop-blur-2xl transition-all hover:-translate-y-0.5 hover:border-white/50 hover:bg-white/50 hover:shadow-2xl py-1">
                        <div className="flex items-start gap-4 p-2 px-3">
                          <div className="mt-0.5 flex h-6 w-9 items-center justify-center rounded-2xl bg-red-500/90 text-xs font-bold tracking-wide text-white shadow-md">
                            {donor.bloodType}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className=" flex gap-3 truncate text-sm font-semibold text-gray-900 group-hover:text-gray-950">
                                  <span>{donor.name}</span>
                                  <span className="shrink-0 rounded-full bg-white/80 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-red-600 shadow-sm">
                                    {distanceKm.toFixed(1)} km
                                  </span>
                                </p>
                                <p className="mt-0.5 line-clamp-1 text-[11px] text-gray-600 flex gap-3">
                                    {placeName || "Selected location"}
                                </p>
                              </div>
                              <Badge className="bg-transparent">
                                {isAuthenticated ? (
                                  <CallButton donorId={donor._id} donorName={donor.name} />
                                ) : (
                                  <a href="/auth/login" className="text-xs font-semibold text-blue-600 hover:text-blue-700 underline">
                                    Login to Call
                                  </a>
                                )}
                              </Badge>
                            </div>

                            {/* <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
                              <span className="inline-flex items-center gap-1 text-[11px] text-gray-700">
                                <Phone className="h-3 w-3 text-gray-500" />
                                <span>{donor.phone}</span>
                              </span>
                              <span className="inline-flex items-center gap-1 text-[11px] text-gray-700">
                                <Mail className="h-3 w-3 text-gray-500" />
                                <span className="truncate">{donor.email}</span>
                              </span>
                            </div> */}
                          </div>
                        </div> 
                      </Card>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="h-full flex items-center justify-center bg-gray-100">
              <p className="text-gray-500">Set a location to view the map</p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
