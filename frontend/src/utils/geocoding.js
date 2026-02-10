/**
 * Reverse Geocoding Utility
 * Converts Latitude/Longitude into a human-readable address using OpenStreetMap Nominatim API.
 * 
 * ACADEMIC NOTE:
 * Reverse Geocoding translates spatial coordinates (lat/lng) into semantic data (addresses).
 * We use Nominatim (OSM) as it is open-source. For production systems handling high load,
 * caching (Redis) or paid services (Google Maps API) would be preferred to avoid rate limits.
 */

export const reverseGeocode = async (lat, lng) => {
    try {
        const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`, {
            headers: {
                'User-Agent': 'DealRadar-StudentProject/1.0'
            }
        });
        const data = await response.json();
        return data.display_name || "Unknown Location";
    } catch (error) {
        console.error("Geocoding failed:", error);
        return "Location details unavailable";
    }
};
