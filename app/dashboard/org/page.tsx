"use client";

import { useState, useCallback } from "react";
import { Droplets } from "lucide-react";
import SearchPanel from "@/components/dashboard/SearchPanel";
import DonorList from "@/components/dashboard/DonorList";
import DonorMapWrapper from "@/mapComponents/DonorMapWrapper";
import { POKHARA_COORDS, DEFAULT_RADIUS } from "@/lib/constants";
import type { SearchResult, SearchResponse } from "@/types";

export default function OrgDashboardPage() {
  // Search state
  const [bloodType, setBloodType] = useState("");
  const [radius, setRadius] = useState(DEFAULT_RADIUS);
  const [donors, setDonors] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  // Hospital's location (defaults to Pokhara center — in a real app,
  // this would come from the organization's profile / GPS)
  const hospitalPosition = POKHARA_COORDS;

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
  const handleContact = useCallback(async (donor: SearchResult) => {
    try {
      const res = await fetch("/api/alert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientEmail: `${donor.name.toLowerCase().replace(/\s+/g, ".")}@redsoil.test`,
          donorName: donor.name,
          bloodType: donor.bloodType,
          urgency: "urgent",
          message:
            "A hospital in Pokhara needs your blood type. Please respond if available.",
        }),
      });

      if (res.ok) {
        alert(`Alert sent to ${donor.name}!`);
      } else {
        alert("Failed to send alert. Please try again.");
      }
    } catch {
      alert("Network error. Please try again.");
    }
  }, []);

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
          <div className="overflow-hidden rounded-lg border">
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
