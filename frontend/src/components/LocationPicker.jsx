import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { toast } from 'sonner';
import 'leaflet/dist/leaflet.css';

/**
 * ACADEMIC NOTE: Geographic Data Capture
 * Capturing coordinates via a Map interface significantly reduces "Input Errors" 
 * compared to manual coordinate entry. This component follows the "Direct Manipulation" 
 * design pattern where users interact with the data representation (the map) to produce 
 * data (lat/lng coordinates).
 */

// Fix for default Leaflet marker icons not showing in React/Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const LocationPicker = ({ onLocationSelect, defaultCenter = [9.9312, 76.2673] }) => {
    const [position, setPosition] = useState(null);
    const [center, setCenter] = useState(defaultCenter);

    /**
     * ACADEMIC NOTE: Browser Geolocation API
     * The Geolocation API is used because it provides immediate, client-side coordinates without 
     * external API costs or latency. 
     * LIMITATIONS: Accuracy varies based on device hardware (GPS vs IP-based) and environmental 
     * factors. It should be treated as a "Suggestion" rather than absolute truth, which is 
     * why we allow manual correction on the map.
     */
    const detectLocation = () => {
        if (!navigator.geolocation) {
            toast.error("Geolocation is not supported by your browser");
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const { latitude, longitude } = pos.coords;
                const newPos = [latitude, longitude];
                setPosition(newPos);
                setCenter(newPos); // Center map on detection
                if (onLocationSelect) {
                    onLocationSelect(latitude, longitude);
                }
            },
            (err) => {
                console.error(err);
                toast.error("Location permission denied. Please select manually on the map.");
            },
            { enableHighAccuracy: true }
        );
    };

    // Component to handle map clicks and programmatic center updates
    const LocationFinder = () => {
        const map = useMapEvents({
            click(e) {
                const { lat, lng } = e.latlng;
                setPosition([lat, lng]);
                if (onLocationSelect) {
                    onLocationSelect(lat, lng);
                }
            },
        });

        // Effect to center map when 'center' state changes (e.g. from geolocation)
        React.useEffect(() => {
            map.setView(center, map.getZoom());
        }, [center, map]);

        return position ? <Marker position={position} /> : null;
    };

    return (
        <div style={{ position: 'relative' }}>
            {/* Float Button for Auto-Detect */}
            <button
                type="button"
                onClick={detectLocation}
                style={{
                    position: 'absolute',
                    top: '10px',
                    right: '10px',
                    zIndex: 1000,
                    background: '#6366f1',
                    color: 'white',
                    border: 'none',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    fontSize: '12px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                }}
            >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="3" /></svg>
                Use My Location
            </button>

            <div style={{
                height: '400px',
                width: '100%',
                borderRadius: '16px',
                overflow: 'hidden',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
                zIndex: 1
            }}>
                <MapContainer
                    center={center}
                    zoom={13}
                    scrollWheelZoom={true}
                    style={{ height: '100%', width: '100%' }}
                >
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <LocationFinder />
                </MapContainer>

                <div style={{
                    padding: '10px 15px',
                    background: 'rgba(15, 23, 42, 0.9)',
                    color: '#94a3b8',
                    fontSize: '12px',
                    textAlign: 'center'
                }}>
                    {position
                        ? `Selected: ${position[0].toFixed(6)}, ${position[1].toFixed(6)}`
                        : "Click on the map or use 'Auto-Detect' to pin your shop's location"}
                </div>
            </div>
        </div>
    );
};

export default LocationPicker;
