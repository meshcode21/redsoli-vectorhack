"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, Circle } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { POKHARA_COORDS } from "@/lib/constants";
import type { SearchResult } from "@/types";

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
const hospitalIcon = new L.Icon({
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png",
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
  donors?: SearchResult[];
  /** Search radius in meters (draws a circle) */
  radius?: number;
  /** Hospital/search center position */
  hospitalPosition?: { lat: number; lng: number };
}

export default function DonorMap({
  center = POKHARA_COORDS,
  zoom = 13,
  donors = [],
  radius,
  hospitalPosition,
}: DonorMapProps) {
  useEffect(() => {
    fixLeafletIcons();
  }, []);

  const mapCenter: [number, number] = [center.lat, center.lng];
  const hospitalPos: [number, number] = hospitalPosition
    ? [hospitalPosition.lat, hospitalPosition.lng]
    : mapCenter;

  return (
    <MapContainer
      center={mapCenter}
      zoom={zoom}
      scrollWheelZoom={true}
      className="h-full w-full rounded-lg"
      style={{ minHeight: "400px" }}
    >
      {/* OpenStreetMap tile layer */}
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {/* Hospital / Search center marker */}
      <Marker position={hospitalPos} icon={hospitalIcon}>
        <Popup>
          <strong>Search Center</strong>
          <br />
          Hospital / Your Location
        </Popup>
      </Marker>

      {/* Search radius circle */}
      {radius && (
        <Circle
          center={hospitalPos}
          radius={radius}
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
            <div className="min-w-[150px]">
              <p className="font-semibold">{donor.name}</p>
              <p className="text-sm">
                Blood Type:{" "}
                <span className="font-bold text-red-600">
                  {donor.bloodType}
                </span>
              </p>
              <p className="text-sm text-gray-500">{donor.phone}</p>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
