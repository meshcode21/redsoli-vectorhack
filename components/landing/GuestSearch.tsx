"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BLOOD_TYPES } from "@/lib/constants";

export default function GuestSearch() {
  const router = useRouter();
  const [bloodType, setBloodType] = useState("");

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (bloodType && bloodType !== "all") {
      params.set("bloodType", bloodType);
    }
    router.push(`/search?${params.toString()}`);
  };

  return (
    <section className="bg-muted/40 py-16">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mx-auto max-w-xl text-center">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Quick Search
          </h2>
          <p className="mt-2 text-muted-foreground">
            Find available blood donors near Pokhara immediately
          </p>

          {/* Search bar */}
          <div className="mt-8 flex items-center gap-3">
            <Select value={bloodType} onValueChange={setBloodType}>
              <SelectTrigger className="flex-1 bg-background">
                <SelectValue placeholder="Select blood type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Blood Types</SelectItem>
                {BLOOD_TYPES.map((bt) => (
                  <SelectItem key={bt} value={bt}>
                    {bt}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button
              onClick={handleSearch}
              className="bg-red-600 hover:bg-red-700"
              size="lg"
            >
              <Search className="mr-2 h-4 w-4" />
              Search
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
