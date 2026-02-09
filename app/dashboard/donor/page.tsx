"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { Droplets, MapPin, Phone, Mail, Loader2 } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import DonorMapWrapper from "@/mapComponents/DonorMapWrapper";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { POKHARA_COORDS } from "@/lib/constants";
import { getPlaceName } from "@/lib/geo";

interface DonorProfile {
  _id: string;
  name: string;
  email: string;
  phone: string;
  bloodType: string;
  isAvailable: boolean;
  location?: {
    type: string;
    coordinates: [number, number]; // [lng, lat]
  };
}

export default function DonorProfilePage() {
  const { data: session } = useSession();
  const [donor, setDonor] = useState<DonorProfile | null>(null);
  const [isAvailable, setIsAvailable] = useState(true);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);
  const [placeName, setPlaceName] = useState("Loading location...");

  const fetchProfile = useCallback(async () => {
    if (!session?.user?.id) return;
    try {
      const res = await fetch(`/api/donors/${session.user.id}`);
      if (res.ok) {
        const data = await res.json();
        setDonor(data.donor);
        setIsAvailable(data.donor.isAvailable);
      }
    } catch (err) {
      console.error("Failed to load profile:", err);
    } finally {
      setLoading(false);
    }
  }, [session?.user?.id]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleToggle = async (checked: boolean) => {
    if (!session?.user?.id) return;
    setToggling(true);
    setIsAvailable(checked);

    try {
      const res = await fetch(`/api/donors/${session.user.id}/availability`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isAvailable: checked }),
      });

      if (!res.ok) {
        // Revert on failure
        setIsAvailable(!checked);
      }
    } catch {
      setIsAvailable(!checked);
    } finally {
      setToggling(false);
    }
  };

  const donorLocation = donor?.location?.coordinates
    ? { lat: donor.location.coordinates[1], lng: donor.location.coordinates[0] }
    : POKHARA_COORDS;

  // Fetch place name when donor location is available
  useEffect(() => {
    getPlaceName(donorLocation.lat, donorLocation.lng).then(setPlaceName);
  }, [donorLocation.lat, donorLocation.lng]);

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-red-600" />
        </div>
      </div>
    );
  }

  if (!donor) {
    return (
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <div className="flex flex-1 items-center justify-center text-muted-foreground">
          Could not load your profile.
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6">
        <div className="space-y-6">
          {/* Page header */}
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold">
              <Droplets className="h-6 w-6 text-red-600" />
              Donor Profile
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Manage your availability and profile information
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Profile card */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>{donor.name}</CardTitle>
                    <CardDescription>Blood Donor</CardDescription>
                  </div>
                  <Badge
                    variant="secondary"
                    className="bg-red-100 text-red-700 text-lg px-3 py-1"
                  >
                    {donor.bloodType}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Availability toggle */}
                <div className="flex items-center justify-between rounded-lg border p-4">
                  <div>
                    <p className="font-medium">Available for Donation</p>
                    <p className="text-sm text-muted-foreground">
                      {isAvailable
                        ? "You'll appear in search results"
                        : "You're hidden from searches"}
                    </p>
                  </div>
                  <Switch
                    checked={isAvailable}
                    onCheckedChange={handleToggle}
                    disabled={toggling}
                  />
                </div>

                <Separator />

                {/* Contact info */}
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-sm">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span>{donor.email}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span>{donor.phone}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span>{placeName}</span>
                  </div>
                </div>

                {/* Status indicator */}
                <div
                  className={`rounded-lg p-3 text-center text-sm font-medium ${
                    isAvailable
                      ? "bg-green-100 text-green-700"
                      : "bg-yellow-100 text-yellow-700"
                  }`}
                >
                  {isAvailable
                    ? "✓ You are currently available for donation"
                    : "⏸ You are currently unavailable"}
                </div>
              </CardContent>
            </Card>

            {/* Mini map showing donor's location */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Your Location</CardTitle>
                <CardDescription>
                  This is how hospitals will find you
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-87.5 overflow-hidden rounded-lg">
                  <DonorMapWrapper
                    center={donorLocation}
                    zoom={15}
                    hospitalPosition={donorLocation}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
