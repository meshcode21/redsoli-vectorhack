/**
 * app/auth/register/page.tsx
 * Tabbed registration page — Donor or Organization.
 */

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Droplet, Loader2 } from "lucide-react";
import { BLOOD_TYPES, POKHARA_COORDS } from "@/lib/constants";
import { Navigation } from "lucide-react";
import { getPlaceName } from "@/lib/geo";

function DonorForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [bloodType, setBloodType] = useState("");
  const [isLocating, setIsLocating] = useState(false);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(
    null,
  );
  const [locationError, setLocationError] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!coords) {
      setLocationError(true);
      setError("Please set your current location before registering.");
      return;
    }

    setLocationError(false);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/register/donor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          password,
          phone,
          bloodType,
          location: coords,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Registration failed");
        setLoading(false);
        return;
      }

      // Auto sign-in and redirect to donor dashboard
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.ok) {
        router.push("/dashboard/donor");
      } else {
        // Fallback: send to login if auto sign-in fails
        router.push("/auth/login?registered=true");
      }
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  const handleGeolocation = () => {
    setError(""); // Clear errors when trying to locate
    if (!navigator.geolocation) return alert("Geolocation not supported");

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setIsLocating(false);
        setLocationError(false);
      },
      (error) => {
        setIsLocating(false);
        setError("Please allow location access to find donors near you.");
      },
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="donor-name">Full Name</Label>
        <Input
          id="donor-name"
          placeholder="Ram Bahadur"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="donor-email">Email</Label>
        <Input
          id="donor-email"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="donor-password">Password</Label>
        <Input
          id="donor-password"
          type="password"
          placeholder="At least 6 characters"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="donor-phone">Phone</Label>
        <Input
          id="donor-phone"
          type="tel"
          placeholder="98XXXXXXXX"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="donor-blood">Blood Type</Label>
        <Select value={bloodType} onValueChange={setBloodType} required>
          <SelectTrigger id="donor-blood">
            <SelectValue placeholder="Select blood type" />
          </SelectTrigger>
          <SelectContent>
            {BLOOD_TYPES.map((bt) => (
              <SelectItem key={bt} value={bt}>
                {bt}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* 3. Current Location Button */}
      <div className="space-y-1">
        <Label>
          Set Your Current Location <span className="text-red-500">*</span>
        </Label>
        <button
          type="button"
          onClick={handleGeolocation}
          disabled={isLocating}
          className={`w-full flex items-center justify-center gap-2 py-2 px-3 border-2 border-dashed rounded-xl transition-all font-semibold ${
            coords
              ? "border-green-500 text-green-600 bg-green-50"
              : locationError
                ? "border-red-500 text-red-600 bg-red-50"
                : "border-gray-200 text-gray-500 hover:border-red-300 hover:text-red-600"
          }`}
        >
          {isLocating ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <Navigation size={18} />
          )}
          <span>
            {isLocating
              ? "Locating..."
              : coords
                ? "Location Captured ✓"
                : "Use My Current Location"}
          </span>
        </button>
      </div>

      <Button
        type="submit"
        className="w-full bg-red-600 hover:bg-red-700"
        disabled={loading}
      >
        {loading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Creating account…
          </>
        ) : (
          "Register as Donor"
        )}
      </Button>
    </form>
  );
}

function OrgForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [orgName, setOrgName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [isLocating, setIsLocating] = useState(false);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(
    null,
  );
  const [locationError, setLocationError] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!coords) {
      setLocationError(true);
      setError("Please set your current location before registering.");
      return;
    }

    setLocationError(false);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/register/org", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orgName,
          email,
          password,
          phone,
          address,
          location: coords,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Registration failed");
        setLoading(false);
        return;
      }

      // Auto sign-in and redirect to org dashboard
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.ok) {
        router.push("/dashboard/org");
      } else {
        router.push("/auth/login?registered=true");
      }
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  const handleGeolocation = () => {
    setError("");
    if (!navigator.geolocation) return alert("Geolocation not supported");

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const newCoords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setCoords(newCoords);
        setIsLocating(false);
        setLocationError(false);
        // Auto-fill address from coordinates
        const placeName = await getPlaceName(newCoords.lat, newCoords.lng);
        setAddress(placeName);
      },
      () => {
        setIsLocating(false);
        setError("Please allow location access.");
      },
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="org-name">Organization Name</Label>
        <Input
          id="org-name"
          placeholder="Western Regional Hospital"
          value={orgName}
          onChange={(e) => setOrgName(e.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="org-email">Email</Label>
        <Input
          id="org-email"
          type="email"
          placeholder="hospital@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="org-password">Password</Label>
        <Input
          id="org-password"
          type="password"
          placeholder="At least 6 characters"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="org-phone">Phone</Label>
        <Input
          id="org-phone"
          type="tel"
          placeholder="061-XXXXXX"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
        />
      </div>

      {/* Current Location Button */}
      <div className="space-y-1">
        <Label>
          Set Your Current Location <span className="text-red-500">*</span>
        </Label>
        <button
          type="button"
          onClick={handleGeolocation}
          disabled={isLocating}
          className={`w-full flex items-center justify-center gap-2 py-2 px-3 border-2 border-dashed rounded-xl transition-all font-semibold ${
            coords
              ? "border-green-500 text-green-600 bg-green-50"
              : locationError
                ? "border-red-500 text-red-600 bg-red-50"
                : "border-gray-200 text-gray-500 hover:border-red-300 hover:text-red-600"
          }`}
        >
          {isLocating ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <Navigation size={18} />
          )}
          <span>
            {isLocating
              ? "Locating..."
              : coords
                ? address || "Location Captured ✓"
                : "Use My Current Location"}
          </span>
        </button>
      </div>

      <Button
        type="submit"
        className="w-full bg-red-600 hover:bg-red-700"
        disabled={loading}
      >
        {loading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Creating account…
          </>
        ) : (
          "Register Organization"
        )}
      </Button>
    </form>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Register Page                                                */
/* ------------------------------------------------------------------ */

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-linear-to-br from-red-50 to-white px-4 py-8">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
            <Droplet className="h-6 w-6 text-red-600" />
          </div>
          <CardTitle className="text-2xl font-bold">
            Create an account
          </CardTitle>
          <CardDescription>
            Join the Redsoil blood donation network
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Tabs defaultValue="donor" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="donor">Donor</TabsTrigger>
              <TabsTrigger value="organization">Organization</TabsTrigger>
            </TabsList>

            <TabsContent value="donor" className="mt-4">
              <DonorForm />
            </TabsContent>

            <TabsContent value="organization" className="mt-4">
              <OrgForm />
            </TabsContent>
          </Tabs>
        </CardContent>

        <CardFooter className="justify-center">
          <p className="text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              href="/auth/login"
              className="font-medium text-red-600 hover:underline"
            >
              Sign in
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
