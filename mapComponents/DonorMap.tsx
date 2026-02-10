"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Donor } from "@/types";

// Fix Leaflet default icon paths (broken by bundlers)
const fixLeafletIcons = () => {
  L.Icon.Default.mergeOptions({
    iconRetinaUrl:
      "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  });
};

// Custom red icon for the hospital/search center
const userIcon = new L.Icon({
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

// Custom icon for donor markers
const donorIcon = new L.Icon({
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-blue.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

interface DonorMapProps {
  /** Map center — defaults to Pokhara */
  center?: { lat: number; lng: number };
  /** Zoom level — default 13 */
  zoom?: number;
  /** List of donors to display as markers */
  // donors?: Donor[];
  donors?: Donor[];
  /** Search radius in kilometers (draws a circle + can adjust bounds) */
  radius?: number;
  /** If true, fit to radius only once (on first ready), not on every radius change */
  fitOnce?: boolean;
}


interface MapProps {
  center: [number, number];
  radiusKm: number;
}

// Internal controller to handle the "Zoom to Fit" logic
function ChangeView({ center, radius, fitOnce }: DonorMapProps) {
  const map = useMap();
  const [hasFitted, setHasFitted] = useState(false);

  useEffect(() => {
    // Guard: ensure map exists, is ready, and has valid parameters
    if (!map || !center || (center.lat === 0 && center.lng === 0) || !radius) {
      return;
    }

    // When fitOnce=true, only animate the first time
    if (fitOnce && hasFitted) {
      return;
    }

    // Wait for map to be fully ready
    const timer = setTimeout(() => {
      try {
        // Ensure map container is properly sized
        if (map.getContainer && map.getContainer()) {
          map.invalidateSize(false);
        }

        // Create and use circle for bounds calculation
        const circle = L.circle([center.lat, center.lng], {
          radius: radius * 1000,
        }).addTo(map);
        
        const bounds = circle.getBounds();
        circle.remove();

        // Apply bounds only if valid
        if (bounds && bounds.isValid()) {
          map.fitBounds(bounds, {
            padding: [50, 50],
            animate: true,
            maxZoom: 15,
          });
          if (fitOnce) {
            setHasFitted(true);
          }
        } else {
          // Fallback to setView if bounds invalid
          map.setView([center.lat, center.lng], 13);
        }
      } catch (e) {
        console.warn("Error fitting bounds, using fallback setView:", e);
        try {
          if (map && map.setView) {
            map.setView([center.lat, center.lng], 13);
          }
        } catch (fallbackError) {
          console.error("Fallback setView also failed:", fallbackError);
        }
      }
    }, 150);

    return () => clearTimeout(timer);
  }, [center, radius, map, fitOnce, hasFitted]);

  return null;
}

export default function DonorMap({
  center = { lat: 0, lng: 0 },
  zoom = 13,
  donors = [],
  radius,
  fitOnce,
}: DonorMapProps) {
  useEffect(() => {
    fixLeafletIcons();
  }, []);

  return (
    <MapContainer
    center={[center.lat, center.lng]}
    zoom={zoom}
    scrollWheelZoom={true}
    className="h-full w-full rounded-lg"
    style={{ minHeight: "400px" }}
    >
      {/* OpenStreetMap tile layer */}
      <TileLayer
        // attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {/* ChangeView controller */}
      <ChangeView
        center={center}
        radius={radius ? radius : undefined}
        fitOnce={fitOnce}
      />

      {/* Hospital / Search center marker - only show if valid coordinates */}
      {(center.lat !== 0 || center.lng !== 0) && (
        <Marker position={[center.lat, center.lng]} icon={userIcon}>
          <Popup>
            <strong>Search Center</strong>
            <br />
            Hospital / Your Location
          </Popup>
        </Marker>
      )}

      {/* Search radius circle - only show if valid coordinates and radius */}
      {radius && (center.lat !== 0 || center.lng !== 0) && (
        <Circle
          center={[center.lat, center.lng]}
          radius={radius * 1000}
          pathOptions={{
            color: "#dc2626",
            fillColor: "#dc2626",
            fillOpacity: 0.08,
            weight: 2,
          }}
        />
      )}

      {/* Donor markers */}
      {donors.map((donor) => (
        <Marker
          key={donor._id}
          position={[
            donor.location.coordinates[1], // lat
            donor.location.coordinates[0], // lng
          ]}
        >
          <Popup>
            <div className="min-w-37.5">
              <p className="font-semibold">{donor.name}</p>
              <p className="text-sm">
                Blood Type:{" "}
                <span className="font-bold text-red-600">
                  {donor.bloodType}
                </span>
              </p>
              <p className="text-sm text-gray-500">{donor.phone}</p>
              <p className="text-sm text-gray-500">{donor.email}</p>
            </div>
          </Popup>
        </Marker>
      ))}

    </MapContainer>
  );
}
