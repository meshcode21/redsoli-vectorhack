"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Search } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import DonorMapWrapper from "@/map/DonorMapWrapper";
import DonorList from "@/components/dashboard/DonorList";
import Navbar from "@/components/layout/Navbar";
import { BLOOD_TYPES, POKHARA_COORDS, DEFAULT_RADIUS } from "@/lib/constants";
import type { SearchResult, SearchResponse } from "@/types";

function SearchContent() {
  const searchParams = useSearchParams();
  const urlBloodType = searchParams.get("bloodType") || "";

  const [bloodType, setBloodType] = useState(urlBloodType);
  const [donors, setDonors] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const fetchDonors = useCallback(async (bt: string) => {
    setIsLoading(true);
    setHasSearched(true);

    try {
      const params = new URLSearchParams({
        lat: POKHARA_COORDS.lat.toString(),
        lng: POKHARA_COORDS.lng.toString(),
        radius: DEFAULT_RADIUS.toString(),
      });

      if (bt && bt !== "all") {
        params.set("bloodType", bt);
      }

      const res = await fetch(`/api/search?${params}`);
      const data: SearchResponse = await res.json();

      if (res.ok) {
        setDonors(data.donors);
      }
    } catch (error) {
      console.error("Search error:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Auto-search on mount if blood type is in URL
  useEffect(() => {
    fetchDonors(urlBloodType);
  }, [urlBloodType, fetchDonors]);

  const handleSearch = () => {
    fetchDonors(bloodType);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button asChild variant="ghost" size="icon">
          <Link href="/">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Find Blood Donors</h1>
          <p className="text-sm text-muted-foreground">
            Searching within {DEFAULT_RADIUS / 1000}km of Pokhara center
          </p>
        </div>
      </div>

      {/* Search controls */}
      <div className="relative z-20 flex items-end gap-3">
        <div className="flex-1 max-w-xs">
          <label className="mb-1.5 block text-sm font-medium">Blood Type</label>
          <Select value={bloodType} onValueChange={setBloodType}>
            <SelectTrigger>
              <SelectValue placeholder="All types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              {BLOOD_TYPES.map((bt) => (
                <SelectItem key={bt} value={bt}>
                  {bt}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button
          onClick={handleSearch}
          disabled={isLoading}
          className="bg-red-600 hover:bg-red-700"
        >
          <Search className="mr-2 h-4 w-4" />
          {isLoading ? "Searching..." : "Search"}
        </Button>
      </div>

      {/* Results — map + list */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="overflow-hidden rounded-lg border">
            <DonorMapWrapper
              center={POKHARA_COORDS}
              donors={donors}
              radius={hasSearched ? DEFAULT_RADIUS : undefined}
              hospitalPosition={POKHARA_COORDS}
            />
          </div>
        </div>
        <div>
          <DonorList
            donors={donors}
            isLoading={isLoading}
            showContact={false}
          />
        </div>
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6">
        <Suspense
          fallback={<div className="p-8 text-center">Loading search...</div>}
        >
          <SearchContent />
        </Suspense>
      </main>
    </div>
  );
}
