/**
 * app/auth/register/page.tsx
 * Tabbed registration page — Donor or Organization.
 */

"use client";

import { useState, useEffect, useRef } from "react";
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
import { ArrowLeft, Droplet, Home, Loader2, MapPin, MapPinned } from "lucide-react";
import { BLOOD_TYPES } from "@/lib/constants";
import { getPlaceName, searchPlaces, PlaceSearchResult } from "@/lib/geo";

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
  const [addressQuery, setAddressQuery] = useState("");
  const [addressLabel, setAddressLabel] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<PlaceSearchResult[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchingPlaces, setSearchingPlaces] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Close suggestions when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Debounced search for suggestions
  const handleAddressChange = (value: string) => {
    setAddressQuery(value);
    setError("");
    setLocationError(false);

    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (!value.trim()) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setSearchingPlaces(true);
      try {
        const results = await searchPlaces(value, 5);
        setSuggestions(results);
        setShowSuggestions(results.length > 0);
      } catch {
        setSuggestions([]);
      } finally {
        setSearchingPlaces(false);
      }
    }, 400);
  };

  // Select a suggestion
  const handleSelectSuggestion = (place: PlaceSearchResult) => {
    setCoords({ lat: place.lat, lng: place.lng });
    setAddressLabel(place.displayName);
    setAddressQuery(place.displayName);
    setSuggestions([]);
    setShowSuggestions(false);
    setLocationError(false);
  };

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

  const handleGeolocation = async () => {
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
        setLocationError(false);
        // Auto-fill address from coordinates
        const placeName = await getPlaceName(newCoords.lat, newCoords.lng);
        setAddressLabel(placeName);
        setAddressQuery(placeName);
        setIsLocating(false);
      },
      () => {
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
        <p className="text-xs text-muted-foreground">
          This number will be used in emergency situations to connect with you.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="donor-blood">Blood Type</Label>
        <Select value={bloodType} onValueChange={setBloodType} required>
          <SelectTrigger id="donor-blood" className="w-full">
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

      {/* Location — search by name or use current location */}
      <div className="space-y-2" ref={wrapperRef}>
        <Label htmlFor="donor-address">
          Your Location
        </Label>
        <p className="text-xs text-muted-foreground">
          Search for your area or use <MapPinned className="inline h-3 w-3" />{" "}
          to set current location
        </p>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Input
              id="donor-address"
              placeholder="Search your area, e.g. Lakeside, Pokhara"
              value={addressQuery}
              onChange={(e) => handleAddressChange(e.target.value)}
              onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
              className={locationError && !coords ? "border-red-500" : ""}
            />
            {searchingPlaces && (
              <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-gray-400" />
            )}
            {/* Suggestions dropdown */}
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                {suggestions.map((place, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectSuggestion(place)}
                    className="w-full px-3 py-2 text-left text-sm hover:bg-gray-50 flex items-start gap-2 border-b last:border-b-0"
                  >
                    <MapPin className="h-4 w-4 text-gray-400 mt-0.5 shrink-0" />
                    <span className="line-clamp-2">{place.displayName}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={handleGeolocation}
            disabled={isLocating}
            className={`shrink-0 ${coords ? "border-green-500 text-green-600 bg-green-50 hover:bg-green-100" : ""}`}
            title="Use current location"
          >
            {isLocating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <MapPinned className="h-4 w-4" />
            )}
          </Button>
        </div>
        {/* Selected location display */}
        {coords && addressLabel && (
          <div className="flex items-center gap-2 text-xs text-green-600 bg-green-50 px-3 py-2 rounded-lg">
            <MapPin className="h-3 w-3" />
            <span className="font-medium">Selected:</span>
            <span className="truncate">{addressLabel}</span>
          </div>
        )}
      </div>

      <div className="flex mt-2  gap-2 items-center">
        <input
          type="checkbox"
          id="donor-terms"
          checked={acceptedTerms}
          onChange={(e) => setAcceptedTerms(e.target.checked)}
          className="mt-1 h-4 w-4 rounded border-gray-300 text-red-600 focus:ring-red-500"
        />
        <Label
          htmlFor="donor-terms"
          className="text-xs text-muted-foreground cursor-pointer"
        >
          I agree to the{" "}
          <Link href="/terms-privacy" className="text-red-500 hover:underline">
            Terms and Conditions
          </Link>{" "}
          and{" "}
          <Link href="/terms-privacy" className="text-red-500 hover:underline">
            Privacy Policy
          </Link>
        </Label>
      </div>

      <Button
        type="submit"
        className="w-full bg-red-600 hover:bg-red-700 mt-2"
        disabled={loading || !acceptedTerms}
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
  const [suggestions, setSuggestions] = useState<PlaceSearchResult[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchingPlaces, setSearchingPlaces] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Close suggestions when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Debounced search for suggestions
  const handleAddressChange = (value: string) => {
    setAddress(value);
    setError("");
    setLocationError(false);

    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (!value.trim()) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setSearchingPlaces(true);
      try {
        const results = await searchPlaces(value, 5);
        setSuggestions(results);
        setShowSuggestions(results.length > 0);
      } catch {
        setSuggestions([]);
      } finally {
        setSearchingPlaces(false);
      }
    }, 400);
  };

  // Select a suggestion
  const handleSelectSuggestion = (place: PlaceSearchResult) => {
    setCoords({ lat: place.lat, lng: place.lng });
    setAddress(place.displayName);
    setSuggestions([]);
    setShowSuggestions(false);
    setLocationError(false);
  };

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

  const handleGeolocation = async () => {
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
        setLocationError(false);
        // Auto-fill address from coordinates
        const placeName = await getPlaceName(newCoords.lat, newCoords.lng);
        setAddress(placeName);
        setIsLocating(false);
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
        <p className="text-xs text-muted-foreground">
          This number will be used in emergency situations to connect with you.
        </p>
      </div>

      {/* Address search with autocomplete */}
      <div className="space-y-2" ref={wrapperRef}>
        <Label htmlFor="org-address">
          Organization Location
        </Label>
        <p className="text-xs text-muted-foreground">
          Search for your location or use{" "}
          <MapPinned className="inline h-3 w-3" /> to set current location
        </p>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Input
              id="org-address"
              placeholder="Search your location, e.g. Lakeside, Pokhara"
              value={address}
              onChange={(e) => handleAddressChange(e.target.value)}
              onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
              className={locationError && !coords ? "border-red-500" : ""}
              required
            />
            {searchingPlaces && (
              <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-gray-400" />
            )}
            {/* Suggestions dropdown */}
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                {suggestions.map((place, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectSuggestion(place)}
                    className="w-full px-3 py-2 text-left text-sm hover:bg-gray-50 flex items-start gap-2 border-b last:border-b-0"
                  >
                    <MapPin className="h-4 w-4 text-gray-400 mt-0.5 shrink-0" />
                    <span className="line-clamp-2">{place.displayName}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={handleGeolocation}
            disabled={isLocating}
            className={`shrink-0 ${coords ? "border-green-500 text-green-600 bg-green-50 hover:bg-green-100" : ""}`}
            title="Use current location"
          >
            {isLocating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <MapPinned className="h-4 w-4" />
            )}
          </Button>
        </div>
        {/* Selected location display */}
        {coords && address && (
          <div className="flex items-center gap-2 text-xs text-green-600 bg-green-50 px-3 py-2 rounded-lg">
            <MapPin className="h-3 w-3" />
            <span className="font-medium">Selected:</span>
            <span className="truncate">{address}</span>
          </div>
        )}
      </div>

      <div className="flex mt-2 gap-2 items-center ">
        <input
          type="checkbox"
          id="org-terms"
          checked={acceptedTerms}
          onChange={(e) => setAcceptedTerms(e.target.checked)}
          className="mt-1 h-3 w-3 rounded border-gray-300 text-red-600 focus:ring-red-500"
        />
        <Label
          htmlFor="org-terms"
          className="text-xs text-muted-foreground cursor-pointer"
        >
          I agree to the{" "}
          <Link href="/terms-privacy" className="text-red-500 hover:underline">
            Terms and Conditions
          </Link>{" "}
          and{" "}
          <Link href="/terms-privacy" className="text-red-500 hover:underline">
            Privacy Policy
          </Link>
        </Label>
      </div>

      <Button
        type="submit"
        className="w-full bg-red-600 hover:bg-red-700"
        disabled={loading || !acceptedTerms}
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


export default function RegisterPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-linear-to-br from-red-50 to-white px-4 py-8">
      <Card className="w-full max-w-md relative">
        <button
          onClick={() => window.history.back()}
          className="absolute top-4 left-4 p-2 rounded-full hover:bg-gray-100 transition-colors"
          title="Go Back"
        >
          <ArrowLeft className="h-5 w-5 text-gray-600" />
        </button>
        <Link
          href="/"
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 transition-colors"
          title="Go to Home"
        >
          <Home className="h-5 w-5 text-gray-600" />
        </Link>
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
