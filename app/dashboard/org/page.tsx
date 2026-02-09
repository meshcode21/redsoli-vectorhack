"use client";

import { useState, useCallback, useEffect } from "react";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { Droplets, Loader2 } from "lucide-react";
import SearchPanel from "@/components/dashboard/SearchPanel";
import DonorList from "@/components/dashboard/DonorList";
import DonorMapWrapper from "@/map/DonorMapWrapper";
import { POKHARA_COORDS, DEFAULT_RADIUS } from "@/lib/constants";
import type { SearchResult, SearchResponse } from "@/types";

export default function OrgDashboardPage() {
  const { data: session } = useSession();

  // Search state
  const [bloodType, setBloodType] = useState("");
  const [radius, setRadius] = useState(DEFAULT_RADIUS);
  const [donors, setDonors] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  // Hospital location loaded from DB
  const [hospitalPosition, setHospitalPosition] = useState(POKHARA_COORDS);
  const [orgName, setOrgName] = useState("Hospital");
  const [positionLoaded, setPositionLoaded] = useState(false);

  // Fetch the org's real location on mount
  useEffect(() => {
    async function fetchOrgLocation() {
      if (!session?.user?.id) return;
      try {
        // Reuse the same endpoint as donor profile since orgs and donors are in the same collection (for dev simplicity, need to change in future)
        const res = await fetch(`/api/donors/${session.user.id}`);
        if (res.ok) {
          const data = await res.json();
          const org = data.donor; // same endpoint, returns the user document
          if (org?.location?.coordinates) {
            setHospitalPosition({
              lat: org.location.coordinates[1],
              lng: org.location.coordinates[0],
            });
          }
          if (org?.orgName) {
            setOrgName(org.orgName);
          }
        }
      } catch (err) {
        console.error("Failed to load org location:", err);
      } finally {
        setPositionLoaded(true);
      }
    }
    fetchOrgLocation();
  }, [session?.user?.id]);

  /** Fetch donors from the search API */
  const handleSearch = useCallback(async () => {
    setIsLoading(true);
    setHasSearched(true);

    try {
      const params = new URLSearchParams({
        lat: hospitalPosition.lat.toString(),
        lng: hospitalPosition.lng.toString(),
        radius: radius.toString(),
      });

      // Only add bloodType if a specific one is selected
      if (bloodType && bloodType !== "all") {
        params.set("bloodType", bloodType);
      }

      const res = await fetch(`/api/search?${params}`);
      const data: SearchResponse = await res.json();

      if (res.ok) {
        setDonors(data.donors);
      } else {
        console.error("Search failed:", data);
        setDonors([]);
      }
    } catch (error) {
      console.error("Search error:", error);
      setDonors([]);
    } finally {
      setIsLoading(false);
    }
  }, [bloodType, radius, hospitalPosition]);

  /** Handle contacting a donor — sends an email alert */
  const handleContact = useCallback(
    async (donor: SearchResult) => {
      try {
        const res = await fetch("/api/alert", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            recipientEmail: donor.email,
            donorName: donor.name,
            bloodType: donor.bloodType,
            urgency: "urgent",
            message: `${orgName} in Pokhara needs your blood type. Please respond if available.`,
          }),
        });

        if (res.ok) {
          toast.success(`Alert sent to ${donor.name}!`);
        } else {
          toast.error("Failed to send alert. Please try again.");
        }
      } catch {
        toast.error("Network error. Please try again.");
      }
    },
    [orgName],
  );

  if (!positionLoaded) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-red-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold">
          <Droplets className="h-6 w-6 text-red-600" />
          Hospital Dashboard
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Search for available blood donors near your hospital
        </p>
      </div>

      {/* Search controls */}
      <SearchPanel
        bloodType={bloodType}
        radius={radius}
        isLoading={isLoading}
        onBloodTypeChange={setBloodType}
        onRadiusChange={setRadius}
        onSearch={handleSearch}
      />

      {/* Map + Donor list — responsive grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Map takes 2/3 on desktop */}
        <div className="lg:col-span-2">
          <div
            className="overflow-hidden relative
           z-10 rounded-lg border"
          >
            <DonorMapWrapper
              center={hospitalPosition}
              donors={donors}
              radius={hasSearched ? radius : undefined}
              hospitalPosition={hospitalPosition}
            />
          </div>
        </div>

        {/* Donor list takes 1/3 on desktop */}
        <div>
          <DonorList
            donors={donors}
            isLoading={isLoading}
            showContact={true}
            onContact={handleContact}
          />
        </div>
      </div>
    </div>
  );
}
