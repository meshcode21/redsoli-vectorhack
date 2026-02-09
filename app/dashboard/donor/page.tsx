"use client";

import { useState } from "react";
import { Droplets, MapPin, Phone, Mail, Calendar } from "lucide-react";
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

// Mock donor data — in production this comes from auth session + DB
const MOCK_DONOR = {
  name: "Ram Bahadur Gurung",
  email: "ram.gurung@example.com",
  phone: "+977-9841000001",
  bloodType: "O+" as const,
  isAvailable: true,
  lastDonationDate: "2025-11-15",
  location: { lat: 28.212, lng: 83.987 },
};

export default function DonorProfilePage() {
  const [isAvailable, setIsAvailable] = useState(MOCK_DONOR.isAvailable);

  const daysSinceLastDonation = Math.floor(
    (Date.now() - new Date(MOCK_DONOR.lastDonationDate).getTime()) /
      (1000 * 60 * 60 * 24),
  );

  const handleToggle = async (checked: boolean) => {
    setIsAvailable(checked);
    // TODO: PATCH /api/donors/:id/availability when auth is implemented
  };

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
                    <CardTitle>{MOCK_DONOR.name}</CardTitle>
                    <CardDescription>Blood Donor</CardDescription>
                  </div>
                  <Badge
                    variant="secondary"
                    className="bg-red-100 text-red-700 text-lg px-3 py-1"
                  >
                    {MOCK_DONOR.bloodType}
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
                  />
                </div>

                <Separator />

                {/* Contact info */}
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-sm">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span>{MOCK_DONOR.email}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span>{MOCK_DONOR.phone}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span>Pokhara, Nepal</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span>
                      Last donated {daysSinceLastDonation} days ago (
                      {MOCK_DONOR.lastDonationDate})
                    </span>
                  </div>
                </div>

                {/* Status indicator */}
                <div
                  className={`rounded-lg p-3 text-center text-sm font-medium ${
                    isAvailable
                      ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                      : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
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
                <div className="h-[350px] overflow-hidden rounded-lg">
                  <DonorMapWrapper
                    center={MOCK_DONOR.location}
                    zoom={15}
                    hospitalPosition={MOCK_DONOR.location}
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
