"use client";

import { Phone, Clock, Droplets } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { SearchResult } from "@/types";

interface DonorCardProps {
  donor: SearchResult;
  /** If true, show the contact button (hidden for guest view) */
  showContact?: boolean;
  onContact?: (donor: SearchResult) => void;
}

export default function DonorCard({
  donor,
  showContact = true,
  onContact,
}: DonorCardProps) {
  const daysSinceLastDonation = donor.lastDonationDate
    ? Math.floor(
        (Date.now() - new Date(donor.lastDonationDate).getTime()) /
          (1000 * 60 * 60 * 24),
      )
    : null;

  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">{donor.name}</CardTitle>
          <Badge
            variant="secondary"
            className="bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
          >
            <Droplets className="mr-1 h-3 w-3" />
            {donor.bloodType}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {/* Phone */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Phone className="h-3.5 w-3.5" />
          <span>{donor.phone}</span>
        </div>

        {/* Last donation */}
        {daysSinceLastDonation !== null && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="h-3.5 w-3.5" />
            <span>Last donated {daysSinceLastDonation} days ago</span>
          </div>
        )}

        {/* Contact button */}
        {showContact && (
          <Button
            onClick={() => onContact?.(donor)}
            variant="outline"
            size="sm"
            className="mt-2 w-full border-red-200 text-red-600 hover:bg-red-50"
          >
            <Phone className="mr-2 h-3.5 w-3.5" />
            Contact Donor
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
