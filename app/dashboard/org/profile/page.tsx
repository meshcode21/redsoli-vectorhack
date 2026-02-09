"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Building2,
  MapPin,
  Phone,
  Mail,
  Loader2,
  ShieldCheck,
  Calendar,
  Star,
} from "lucide-react";

import DonorMapWrapper from "@/map/DonorMapWrapper";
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
import { useSession } from "next-auth/react";

/* -----------------------------------
   Types
----------------------------------- */

interface OrgProfile {
  _id: string;
  name: string;
  email: string;
  phone: string;
  orgName: string;
  address: string;
  role: string;
  isPremium: boolean;
  createdAt: string;
  location?: {
    type: string;
    coordinates: [number, number]; // [lng, lat]
  };
}

export default function OrgProfilePage() {
  const [org, setOrg] = useState<OrgProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const { data: session } = useSession();

  const fetchProfile = useCallback(async () => {
    if (!session?.user?.id) return;
    try {
      const res = await fetch(`/api/org/${session.user.id}`);

      if (!res.ok) {
        throw new Error("Failed to fetch profile");
      }

      const data = await res.json(); // only call once
      console.log("API DATA:", data);

      setOrg(data.organization);
    } catch (err) {
      console.error("Failed to load profile:", err);
    } finally {
      setLoading(false);
    }
  }, [session?.user?.id]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  // Simulate loading
  // useEffect(() => {
  //   setTimeout(() => {
  //     setOrg(DUMMY_ORG);
  //     setLoading(false);
  //   }, 800);
  // }, []);

  const orgLocation = org?.location?.coordinates
    ? { lat: org.location.coordinates[1], lng: org.location.coordinates[0] }
    : POKHARA_COORDS;

  const formattedDate = org
    ? new Date(org.createdAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
      })
    : "";

  /* -----------------------------------
     Loading State
  ----------------------------------- */

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col">
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-red-600" />
        </div>
      </div>
    );
  }

  if (!org) {
    return (
      <div className="flex min-h-screen flex-col">
        <div className="flex flex-1 items-center justify-center text-muted-foreground">
          Could not load organization profile.
        </div>
      </div>
    );
  }

  /* -----------------------------------
     UI
  ----------------------------------- */

  return (
    <div className="flex min-h-screen flex-col">
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6">
        <div className="space-y-6">
          {/* Header */}
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold">
              <Building2 className="h-6 w-6 text-red-600" />
              Organization Profile
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Manage your institution details and location
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Info Card */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>{org.orgName}</CardTitle>
                    <CardDescription>{org.role}</CardDescription>
                  </div>

                  <Badge className="bg-amber-100 text-amber-700">
                    <Star className="mr-1 h-3 w-3 fill-current" />
                    Token:100
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Verification */}
                <div className="flex items-center justify-between rounded-lg border p-4 bg-slate-50">
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="h-5 w-5 text-green-600" />
                    <div>
                      <p className="text-sm font-medium">Verification Status</p>
                      <p className="text-xs text-muted-foreground">
                        Verified Institution
                      </p>
                    </div>
                  </div>

                  <Badge className="bg-green-100 text-green-700">Active</Badge>
                </div>

                <Separator />

                {/* Contact Info */}
                <div className="space-y-3 text-sm">
                  <div className="flex items-center gap-3">
                    <Mail className="h-4 w-4" />
                    {org.email}
                  </div>

                  <div className="flex items-center gap-3">
                    <Phone className="h-4 w-4" />
                    {org.phone}
                  </div>

                  <div className="flex items-center gap-3">
                    <MapPin className="h-4 w-4" />
                    {org.address}
                  </div>

                  <div className="flex items-center gap-3">
                    <Calendar className="h-4 w-4" />
                    Joined {formattedDate}
                  </div>
                </div>

                {!org.isPremium && (
                  <div className="rounded-lg bg-red-50 p-3 border">
                    <p className="text-xs font-semibold text-red-700">
                      Want to reach more donors?
                    </p>
                    <p className="text-[11px] text-red-600 underline cursor-pointer">
                      Buy Credits{" "}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Map Card */}
            <Card>
              <CardHeader>
                <CardTitle>Registered Location</CardTitle>
                <CardDescription>Donors will see this location</CardDescription>
              </CardHeader>

              <CardContent>
                <div className="h-[300px] rounded-lg overflow-hidden border">
                  <DonorMapWrapper
                    center={orgLocation}
                    zoom={15}
                    hospitalPosition={orgLocation}
                  />
                </div>

                <p className="mt-3 text-[11px] text-center text-muted-foreground">
                  Latitude: {orgLocation.lat.toFixed(4)} | Longitude:{" "}
                  {orgLocation.lng.toFixed(4)}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
