/**
 * Calculate the distance between two coordinates using Haversine formula.
 * @returns Distance in kilometers
 */
export function calculateDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export async function getPlaceName(lat: number, lng: number): Promise<string> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&zoom=16&addressdetails=1`,
      {
        headers: {
          "Accept-Language": "en",
        },
      },
    );

    if (!res.ok) return "Unknown location";

    const data = await res.json();
    const addr = data.address;

    if (!addr) return data.display_name || "Unknown location";

    // Build a short, readable name from available fields
    const parts = [
      addr.neighbourhood || addr.suburb || addr.village || addr.hamlet,
      addr.city || addr.town || addr.county,
    ].filter(Boolean);

    return parts.length > 0
      ? parts.join(", ")
      : data.display_name || "Unknown location";
  } catch {
    return "Unknown location";
  }
}

/**
 * React hook helper — fetches place name for given coordinates.
 * Returns { placeName, loading } state values.
 *
 * Usage:
 *   const [placeName, setPlaceName] = useState("Loading...");
 *   useEffect(() => { fetchPlaceName(lat, lng).then(setPlaceName); }, [lat, lng]);
 */
export { getPlaceName as fetchPlaceName };

/**
 * Forward geocoding — search for places by name.
 * Uses OpenStreetMap Nominatim search API.
 */
export interface PlaceSearchResult {
  displayName: string;
  lat: number;
  lng: number;
}

export async function searchPlaces(
  query: string,
  limit = 5,
): Promise<PlaceSearchResult[]> {
  if (!query.trim()) return [];

  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
    query,
  )}&format=json&addressdetails=1&limit=${limit}`;

  const res = await fetch(url, {
    headers: {
      "Accept-Language": "en",
    },
  });

  if (!res.ok) return [];

  const data: Array<{
    display_name: string;
    lat: string;
    lon: string;
  }> = await res.json();

  return data.map((item) => ({
    displayName: item.display_name,
    lat: parseFloat(item.lat),
    lng: parseFloat(item.lon),
  }));
}
