"use client";

import { Donor } from "@/types";
import dynamic from "next/dynamic";

// Dynamically import DonorMap — no server-side rendering
const DonorMap = dynamic(() => import("@/mapComponents/DonorMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-100 w-full items-center justify-center rounded-lg bg-muted">
      <div className="text-center">
        <div className="mx-auto mb-2 h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        <p className="text-sm text-muted-foreground">Loading map...</p>
      </div>
    </div>
  ),
});

interface DonorMapWrapperProps {
  center?: { lat: number; lng: number };
  zoom?: number;
  donors?: Donor[];
  radius?: number;
  hospitalPosition?: { lat: number; lng: number };
  /** If true, fit bounds only once instead of every radius change */
  fitOnce?: boolean;
}

export default function DonorMapWrapper(props: DonorMapWrapperProps) {
  return <DonorMap {...props} />;
}
