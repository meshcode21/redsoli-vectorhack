"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { POKHARA_COORDS } from "@/lib/constants";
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
  /** Search radius in meters (draws a circle) */
  radius?: number;
  /** Hospital/search center position */
  hospitalPosition?: { lat: number; lng: number };
}


interface MapProps {
  center: [number, number];
  radiusKm: number;
}

// Internal controller to handle the "Zoom to Fit" logic
function ChangeView({ center, radius }: DonorMapProps) {
  const map = useMap();

  useEffect(() => {
    if (!center || center.lat === 0 || !radius) return;

    // Use requestAnimationFrame or a small timeout to ensure the map 
    // container has dimensions in the DOM before calculating bounds.
    const timer = setTimeout(() => {
      try {
        map.invalidateSize();

        // FIX: Use map.containerPointToLatLng logic by ensuring 
        // the circle is linked to the map instance for bounds calculation
        const circle = L.circle(center, { radius: radius * 1000 }).addTo(map);
        const bounds = circle.getBounds();
        
        // Remove the temporary circle used for calculation immediately
        circle.remove();

        if (bounds.isValid()) {
          map.fitBounds(bounds, {
            padding: [0, 0],
            animate: true,
            duration: 1.5,
          });
        }
      } catch (e) {
        console.error("Manual fallback to setView:", e);
        map.setView(center, 13);
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [center, radius, map]);

  return null;
}

export default function DonorMap({
  center = { lat: 0, lng: 0 },
  zoom = 13,
  donors = [],
  radius,
  hospitalPosition,
}: DonorMapProps) {
  useEffect(() => {
    fixLeafletIcons();
  }, []);

  // const mapCenter: [number, number] = [center.lat, center.lng];
  // const hospitalPos: [number, number] = hospitalPosition
  //   ? [hospitalPosition.lat, hospitalPosition.lng]
  //   : mapCenter;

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
    <ChangeView center={center} radius={radius ? radius  : undefined} />

      {/* Hospital / Search center marker */}
      <Marker position={[center.lat, center.lng]} icon={userIcon}>
        <Popup>
          <strong>Search Center</strong>
          <br />
          Hospital / Your Location
        </Popup>
      </Marker>

      {/* Search radius circle */}
      {radius && (
        <Circle
          center={[center.lat, center.lng]}
          radius={radius*1000}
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
              <p className="text-sm text-gray-500">{donor.email}</p>
            </div>
          </Popup>
        </Marker>
      ))}
      {/* 3. Donor Locations (Red markers) */}
      {/* {donors.map((donor) => (
        <Marker 
          key={donor.id} 
          position={[donor.lat, donor.lng]} 
          icon={donorIcon}
        >
          <Popup>
            <div className="p-1">
              <h3 className="font-bold text-lg">{donor.name}</h3>
              <p className="text-red-600 font-bold">Blood Group: {donor.blood}</p>
              <button className="mt-2 w-full bg-red-600 text-white text-xs py-1 rounded">
                Contact Donor
              </button>
            </div>
          </Popup>
        </Marker>
      ))} */}

    </MapContainer>
  );
}
