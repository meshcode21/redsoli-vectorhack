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
