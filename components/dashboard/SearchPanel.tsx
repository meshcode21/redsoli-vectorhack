"use client";

import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { BLOOD_TYPES } from "@/lib/constants";

interface SearchPanelProps {
  bloodType: string;
  radius: number;
  isLoading: boolean;
  onBloodTypeChange: (value: string) => void;
  onRadiusChange: (value: number) => void;
  onSearch: () => void;
}

export default function SearchPanel({
  bloodType,
  radius,
  isLoading,
  onBloodTypeChange,
  onRadiusChange,
  onSearch,
}: SearchPanelProps) {
  return (
    <div className="flex flex-wrap items-end gap-4 rounded-lg border bg-card p-4">
      {/* Blood Type Selector */}
      <div className="flex-1 min-w-37.5">
        <label className="mb-1.5 block text-sm font-medium">Blood Type</label>
        <Select value={bloodType} onValueChange={(v) => onBloodTypeChange(v)}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="All types" />
          </SelectTrigger>
          <SelectContent className="relative z-40" position="popper">
            <SelectItem value="all">All Types</SelectItem>
            {BLOOD_TYPES.map((bt) => (
              <SelectItem key={bt} value={bt}>
                {bt}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Radius Slider */}
      <div className="flex-1 min-w-50">
        <label className="mb-1.5 block text-sm font-medium">
          Radius:{" "}
          <span className="text-red-600 font-bold">{radius / 1000} km</span>
        </label>
        <Slider
          value={[radius]}
          onValueChange={([v]) => onRadiusChange(v)}
          min={1000}
          max={20000}
          step={1000}
          className="mt-2"
        />
      </div>

      {/* Search Button */}
      <Button
        onClick={onSearch}
        disabled={isLoading}
        className="bg-red-600 hover:bg-red-700"
      >
        <Search className="mr-2 h-4 w-4" />
        {isLoading ? "Searching..." : "Search Donors"}
      </Button>
    </div>
  );
}
