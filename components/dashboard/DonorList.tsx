"use client";

import { Users } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import DonorCard from "@/components/dashboard/DonorCard";
import type { SearchResult } from "@/types";

interface DonorListProps {
  donors: SearchResult[];
  isLoading: boolean;
  showContact?: boolean;
  onContact?: (donor: SearchResult) => void;
}

export default function DonorList({
  donors,
  isLoading,
  showContact = true,
  onContact,
}: DonorListProps) {
  // Loading skeleton
  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="h-32 animate-pulse rounded-lg border bg-muted"
          />
        ))}
      </div>
    );
  }

  // Empty state
  if (donors.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center">
        <Users className="mb-2 h-10 w-10 text-muted-foreground/50" />
        <p className="text-sm font-medium text-muted-foreground">
          No donors found
        </p>
        <p className="mt-1 text-xs text-muted-foreground/70">
          Try adjusting the search radius or blood type
        </p>
      </div>
    );
  }

  return (
    <div>
      <p className="mb-3 text-sm font-medium text-muted-foreground">
        {donors.length} donor{donors.length !== 1 ? "s" : ""} found
      </p>
      <ScrollArea className="h-[500px] pr-2">
        <div className="space-y-3">
          {donors.map((donor) => (
            <DonorCard
              key={donor._id}
              donor={donor}
              showContact={showContact}
              onContact={onContact}
            />
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
