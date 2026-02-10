"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, MapPin, MapPinned } from "lucide-react";
import { getPlaceName, searchPlaces, PlaceSearchResult } from "@/lib/geo";

export interface LocationSearchProps {
  /** Current coordinates (controlled) */
  value: { lat: number; lng: number } | null;
  /** Called when coords change */
  onChange: (coords: { lat: number; lng: number } | null) => void;
  /** Optional label text */
  label?: string;
  /** Optional helper text */
  helperText?: string;
  /** Placeholder for the search input */
  placeholder?: string;
  /** Show error styling */
  hasError?: boolean;
  /** ID for the input element */
  id?: string;
  /** Whether input is required */
  required?: boolean;
  /** Called with selected address label */
  onAddressChange?: (address: string) => void;
}

export default function LocationSearch({
  value,
  onChange,
  label = "Location",
  helperText,
  placeholder = "Search your area, e.g. Lakeside, Pokhara",
  hasError = false,
  id = "location-search",
  required = false,
  onAddressChange,
}: LocationSearchProps) {
  const [addressQuery, setAddressQuery] = useState("");
  const [addressLabel, setAddressLabel] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<PlaceSearchResult[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchingPlaces, setSearchingPlaces] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
  const handleAddressChange = (inputValue: string) => {
    setAddressQuery(inputValue);
    setError(null);

    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (!inputValue.trim()) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setSearchingPlaces(true);
      try {
        const results = await searchPlaces(inputValue, 5);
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
    onChange({ lat: place.lat, lng: place.lng });
    setAddressLabel(place.displayName);
    setAddressQuery(place.displayName);
    setSuggestions([]);
    setShowSuggestions(false);
    onAddressChange?.(place.displayName);
  };

  // Use current GPS location
  const handleGeolocation = async () => {
    setError(null);
    if (!navigator.geolocation) {
      setError("Geolocation not supported");
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const newCoords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        onChange(newCoords);
        // Auto-fill address from coordinates
        const placeName = await getPlaceName(newCoords.lat, newCoords.lng);
        setAddressLabel(placeName);
        setAddressQuery(placeName);
        onAddressChange?.(placeName);
        setIsLocating(false);
      },
      () => {
        setIsLocating(false);
        setError("Please allow location access.");
      }
    );
  };

  return (
    <div className="space-y-2" ref={wrapperRef}>
      {label && (
        <Label htmlFor={id}>
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </Label>
      )}
      {helperText && (
        <p className="text-xs text-muted-foreground">
          {helperText} <MapPinned className="inline h-3 w-3" />
        </p>
      )}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Input
            id={id}
            placeholder={placeholder}
            value={addressQuery}
            onChange={(e) => handleAddressChange(e.target.value)}
            onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
            className={hasError && !value ? "border-red-500" : ""}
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
          className={`shrink-0 ${value ? "border-green-500 text-green-600 bg-green-50 hover:bg-green-100" : ""}`}
          title="Use current location"
        >
          {isLocating ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <MapPinned className="h-4 w-4" />
          )}
        </Button>
      </div>

      {/* Error message */}
      {error && (
        <p className="text-xs text-red-500">{error}</p>
      )}

      {/* Selected location display */}
      {value && addressLabel && (
        <div className="flex items-center gap-2 text-xs text-green-600 bg-green-50 px-3 py-2 rounded-lg">
          <MapPin className="h-3 w-3" />
          <span className="font-medium">Selected:</span>
          <span className="truncate">{addressLabel}</span>
        </div>
      )}
    </div>
  );
}
