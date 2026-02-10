"use client";

import { useState, useEffect, useMemo } from "react";
import { useSession } from "next-auth/react";
import dynamic from "next/dynamic";
import {
  Search,
  MapPin,
  Send,
  CheckSquare,
  Square,
  Loader2,
  Star,
} from "lucide-react";
import { BLOOD_TYPES } from "@/lib/constants";
import { calculateDistance, getPlaceName } from "@/lib/geo";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import CallButton from "@/components/donor/CallButton";
import { toast } from "sonner";
import type { Donor } from "@/types";

const DonorMap = dynamic(() => import("@/mapComponents/DonorMapWrapper"), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full flex items-center justify-center bg-gray-50">
      Loading Map...
    </div>
  ),
});

interface OrgProfile {
  _id: string;
  name: string;
  orgName: string;
  points?: number;
  location?: { type: string; coordinates: [number, number] };
}

export default function OrgDashboard() {
  const { data: session } = useSession();

  // Organization profile & location
  const [orgProfile, setOrgProfile] = useState<OrgProfile | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);

  // Filter state
  const [selectedBloodTypes, setSelectedBloodTypes] = useState<string[]>([]);
  const [radius, setRadius] = useState(10); // km

  // Donors state
  const [donors, setDonors] = useState<Donor[]>([]);
  const [loadingDonors, setLoadingDonors] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [points, setPoints] = useState(0);

  // Broadcasting state
  const [selectedDonorIds, setSelectedDonorIds] = useState<Set<string>>(
    new Set(),
  );
  const [message, setMessage] = useState("");
  const [urgency, setUrgency] = useState<"normal" | "urgent" | "emergency">(
    "normal",
  );
  const [broadcasting, setBroadcasting] = useState(false);

  // Location name state
  const [placeName, setPlaceName] = useState<string>("");

  // Fetch org profile on mount

  useEffect(() => {
    async function fetchProfile() {
      if (!session?.user?.id) return;
      try {
        const res = await fetch(`/api/org/${session.user.id}`);
        if (res.ok) {
          const data = await res.json();
          setOrgProfile(data.organization);
        }
      } catch (error) {
        console.error("Failed to fetch org profile:", error);
      } finally {
        setLoadingProfile(false);
      }
    }
    fetchProfile();
  }, [session?.user?.id]);

  useEffect(() => {
    setPoints(orgProfile?.points || 0);
  }, [orgProfile]);

  // Org's location
  const orgLocation = useMemo(() => {
    if (!orgProfile?.location?.coordinates) return null;
    const [lng, lat] = orgProfile.location.coordinates;
    return { lat, lng };
  }, [orgProfile]);

  // Fetch place name when location changes
  useEffect(() => {
    if (!orgLocation) {
      setPlaceName("");
      return;
    }
    getPlaceName(orgLocation.lat, orgLocation.lng).then(setPlaceName);
  }, [orgLocation]);

  // Sort donors by distance
  const sortedDonors = useMemo(() => {
    if (!orgLocation) return donors;
    return [...donors].sort((a, b) => {
      const [lngA, latA] = a.location.coordinates;
      const [lngB, latB] = b.location.coordinates;
      const distA = calculateDistance(
        orgLocation.lat,
        orgLocation.lng,
        latA,
        lngA,
      );
      const distB = calculateDistance(
        orgLocation.lat,
        orgLocation.lng,
        latB,
        lngB,
      );
      return distA - distB;
    });
  }, [donors, orgLocation]);

  // Toggle blood type selection
  const toggleBloodType = (type: string) => {
    setSelectedBloodTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type],
    );
  };

  // Search for donors
  // const handleSearch = async () => {
  //   if (!orgLocation) {
  //     toast.error("Organization location not available");
  //     return;
  //   }

  //   setLoadingDonors(true);
  //   setHasSearched(true);
  //   setSelectedDonorIds(new Set());

  //   try {
  //     // If blood types selected, search for each type; otherwise search all
  //     const bloodTypesToSearch =
  //       selectedBloodTypes.length > 0 ? selectedBloodTypes : [undefined];

  //     const allDonors: Donor[] = [];
  //     const seenIds = new Set<string>();

  //     for (const bloodType of bloodTypesToSearch) {
  //       const params = new URLSearchParams({
  //         lat: orgLocation.lat.toString(),
  //         lng: orgLocation.lng.toString(),
  //         radius: (radius * 1000).toString(), // convert km to meters
  //       });
  //       if (bloodType) params.set("bloodType", bloodType);

  //       const res = await fetch(`/api/search?${params}`);
  //       if (res.ok) {
  //         const data = await res.json();
  //         for (const donor of data.donors) {
  //           if (!seenIds.has(donor._id)) {
  //             seenIds.add(donor._id);
  //             allDonors.push(donor);
  //           }
  //         }
  //       }
  //     }

  //     setDonors(allDonors);
  //     if (allDonors.length === 0) {
  //       toast.info("No donors found matching your criteria");
  //     } else {
  //       toast.success(`Found ${allDonors.length} donor(s)`);
  //     }
  //   } catch (error) {
  //     console.error("Search error:", error);
  //     toast.error("Failed to search for donors");
  //   } finally {
  //     setLoadingDonors(false);
  //   }
  // };
  const handleSearch = async () => {
  if (!orgLocation) {
    toast.error("Organization location not available");
    return;
  }

  setLoadingDonors(true);
  setHasSearched(true);
  setSelectedDonorIds(new Set());

  try {
    const params = new URLSearchParams({
      lat: orgLocation.lat.toString(),
      lng: orgLocation.lng.toString(),
      radius: (radius * 1000).toString(),
    });

    if (selectedBloodTypes.length > 0) {
      params.set("bloodTypes", selectedBloodTypes.join(","));
    }

    const res = await fetch(`/api/search?${params}`);
    if (!res.ok) throw new Error("Search failed");

    const data = await res.json();
    setDonors(data.donors);

    if (data.donors.length === 0) {
      toast.info("No donors found matching your criteria");
    } else {
      toast.success(`Found ${data.donors.length} donor(s)`);
    }
  } catch (error) {
    console.error("Search error:", error);
    toast.error("Failed to search for donors");
  } finally {
    setLoadingDonors(false);
  }
};


  // Toggle donor selection
  const toggleDonor = (id: string) => {
    setSelectedDonorIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Select all donors
  const selectAllDonors = () => {
    if (selectedDonorIds.size === sortedDonors.length) {
      setSelectedDonorIds(new Set());
    } else {
      setSelectedDonorIds(new Set(sortedDonors.map((d) => d._id)));
    }
  };

  // Broadcast alerts to selected donors
  const handleBroadcast = async () => {
    if (selectedDonorIds.size === 0) {
      toast.error("Select at least one donor");
      return;
    }
    if (!message.trim()) {
      toast.error("Message is required");
      return;
    }

    setBroadcasting(true);
    let successCount = 0;
    let failCount = 0;

    const selectedDonors = sortedDonors.filter((d) =>
      selectedDonorIds.has(d._id),
    );

    for (const donor of selectedDonors) {
      try {
        const res = await fetch("/api/alert", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            recipientEmail: donor.email,
            donorName: donor.name,
            bloodType: donor.bloodType,
            number: donor.phone,
            urgency,
            message: message.trim(),
          }),
        });
        if (res.ok) {
          successCount++;
          setPoints((prev) => prev - 1);
        } else {
          failCount++;
        }
      } catch {
        failCount++;
      }
    }

    setBroadcasting(false);

    if (successCount > 0) {
      toast.success(`Alerts sent to ${successCount} donor(s)`);
    }
    if (failCount > 0) {
      toast.error(`Failed to send to ${failCount} donor(s)`);
    }
  };

  // Get distance string for a donor
  const getDistanceStr = (donor: Donor) => {
    if (!orgLocation) return "";
    const [lng, lat] = donor.location.coordinates;
    const dist = calculateDistance(orgLocation.lat, orgLocation.lng, lat, lng);
    return dist < 1 ? `${(dist * 1000).toFixed(0)}m` : `${dist.toFixed(1)}km`;
  };

  if (loadingProfile) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-red-500" />
      </div>
    );
  }
  return (
    <div className="flex flex-col h-full overflow-hidden bg-white">
      <main className="flex flex-1 overflow-hidden">
        {/* Sidebar with Tabs */}
        <aside className="w-[400px] bg-white shadow-2xl z-20 flex flex-col">
          <Tabs defaultValue="filter" className="flex flex-col h-full">
            <TabsList className="grid w-full grid-cols-2 pb-11">
              <TabsTrigger className="w-full py-2" value="filter">
                Filter
              </TabsTrigger>
              <TabsTrigger className="w-full py-2" value="broadcast">
                Broadcast{" "}
                <span className="font-medium text-red-400">
                  {sortedDonors.length}
                </span>
                {selectedDonorIds.size > 0 && `(${selectedDonorIds.size})`}
              </TabsTrigger>
            </TabsList>

            {/* Filter Tab */}
            <TabsContent
              value="filter"
              className="flex-1 p-6 space-y-6 overflow-y-auto"
            >
              <div>
                <h2 className="text-xl font-bold text-gray-900">Find Donors</h2>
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
                  className="w-full h-2 accent-red-600 cursor-pointer"
                />
              </div>

              {/* Search Button */}
              <button
                onClick={handleSearch}
                disabled={loadingDonors || !orgLocation}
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

              {/* Location Info */}
              <div className="mt-auto p-4 bg-gray-50 rounded-2xl border border-gray-100 flex items-start gap-3">
                <MapPin className="text-gray-400 shrink-0" size={18} />
                <div className="text-xs text-gray-500 leading-relaxed">
                  <span className="font-semibold text-gray-700">
                    {orgProfile?.orgName || "Your Organization"}
                  </span>
                  <br />
                  {orgLocation ? (
                    <span>{placeName || "Loading location..."}</span>
                  ) : (
                    <span className="text-amber-600">Location not set</span>
                  )}
                </div>
              </div>
            </TabsContent>

            {/* Broadcasting Tab */}
            <TabsContent
              value="broadcast"
              className="flex-1 flex flex-col overflow-hidden"
            >
              {/* Donor List */}
              <div className="flex-1 overflow-y-auto border-b">
                {!hasSearched ? (
                  <div className="p-6 text-center text-gray-500">
                    <p>Use the Filter tab to search for donors first</p>
                  </div>
                ) : sortedDonors.length === 0 ? (
                  <div className="p-6 text-center text-gray-500">
                    <p>No donors found</p>
                  </div>
                ) : (
                  <>
                    {/* Select All Header */}
                    <div
                      className="flex items-center gap-3 px-4 py-3 bg-gray-50 border-b cursor-pointer hover:bg-gray-100"
                      onClick={selectAllDonors}
                    >
                      {selectedDonorIds.size === sortedDonors.length ? (
                        <CheckSquare className="h-5 w-5 text-red-500" />
                      ) : (
                        <Square className="h-5 w-5 text-gray-400" />
                      )}
                      <span className="text-sm font-semibold text-gray-700">
                        Select All ({sortedDonors.length} donors)
                      </span>
                    </div>

                    {/* Donor Items */}
                    {sortedDonors.map((donor) => (
                      <div
                        key={donor._id}
                        className={`flex items-center gap-3 px-4 py-3 border-b transition-colors ${
                          selectedDonorIds.has(donor._id)
                            ? "bg-red-50"
                            : "hover:bg-gray-50"
                        }`}
                      >
                        <div
                          className="cursor-pointer"
                          onClick={() => toggleDonor(donor._id)}
                        >
                          {selectedDonorIds.has(donor._id) ? (
                            <CheckSquare className="h-5 w-5 text-red-500 shrink-0" />
                          ) : (
                            <Square className="h-5 w-5 text-gray-400 shrink-0" />
                          )}
                        </div>
                        <div
                          className="flex-1 min-w-0 cursor-pointer"
                          onClick={() => toggleDonor(donor._id)}
                        >
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-gray-900 truncate">
                              {donor.name}
                            </span>
                            <span className="px-2 py-0.5 text-xs font-bold bg-red-100 text-red-700 rounded">
                              {donor.bloodType}
                            </span>
                          </div>
                          <p className="text-xs text-gray-500 truncate">
                            {donor.email}
                          </p>
                        </div>
                        <span className="text-xs text-gray-400 font-mono mr-2">
                          {getDistanceStr(donor)}
                        </span>
                        <CallButton donor={donor} />
                      </div>
                    ))}
                  </>
                )}
              </div>

              {/* Message Input & Broadcast */}
              <div className="p-4 space-y-3 bg-white">
                {/* Urgency Selection */}
                <div className="flex gap-2">
                  {(["normal", "urgent", "emergency"] as const).map((level) => (
                    <button
                      key={level}
                      onClick={() => setUrgency(level)}
                      className={`flex-1 py-2 rounded-lg text-xs font-semibold capitalize transition-all ${
                        urgency === level
                          ? level === "emergency"
                            ? "bg-red-600 text-white"
                            : level === "urgent"
                              ? "bg-orange-500 text-white"
                              : "bg-blue-500 text-white"
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>

                {/* Message Textarea */}
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Enter your message to donors... (required)"
                  rows={3}
                  maxLength={500}
                  className="w-full px-4 py-3 border rounded-xl resize-none focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none"
                />
                <div className="flex justify-between items-center text-xs text-gray-400">
                  <span>{message.length}/500</span>
                  <Badge className="bg-amber-100 text-amber-700">
                    <Star className="mr-1 h-3 w-3 fill-current" />
                    Tokens: {points}
                  </Badge>
                </div>

                {/* Broadcast Button */}
                <button
                  onClick={handleBroadcast}
                  disabled={
                    broadcasting ||
                    selectedDonorIds.size === 0 ||
                    !message.trim()
                  }
                  className="w-full bg-red-500 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-red-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {broadcasting ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <>
                      <Send size={18} /> Broadcast Alert
                    </>
                  )}
                </button>
              </div>
            </TabsContent>
          </Tabs>
        </aside>

        {/* Map Area */}
        <section className="flex-1 relative h-full">
          {orgLocation ? (
            <DonorMap
              center={orgLocation}
              radius={radius}
              donors={sortedDonors}
              fitOnce
            />
          ) : (
            <div className="h-full flex items-center justify-center bg-gray-100">
              <p className="text-gray-500">
                Set your organization location to view the map
              </p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
