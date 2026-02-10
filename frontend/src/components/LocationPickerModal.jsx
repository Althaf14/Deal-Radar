import React from 'react';
import { X, MapPin } from 'lucide-react';
import LocationPicker from './LocationPicker';

const LocationPickerModal = ({ isOpen, onClose, onLocationSelect, currentPos }) => {
    if (!isOpen) return null;

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: 'rgba(0, 0, 0, 0.7)',
            backdropFilter: 'blur(5px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
        }}>
            <div className="glass" style={{
                width: '100%',
                maxWidth: '600px',
                background: '#0f172a',
                borderRadius: '20px',
                padding: '0',
                overflow: 'hidden',
                boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
                border: '1px solid rgba(255,255,255,0.1)'
            }}>
                <div style={{
                    padding: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderBottom: '1px solid rgba(255,255,255,0.05)'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <MapPin size={20} color="#6366f1" />
                        <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: '700' }}>Select Location</h3>
                    </div>
                    <button
                        onClick={onClose}
                        style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
                    >
                        <X size={24} />
                    </button>
                </div>

                <div style={{ padding: '20px' }}>
                    {/* Reuse existing LocationPicker but force height */}
                    <div style={{ height: '300px' }}>
                        <style>{`
                            .leaflet-container { height: 100% !important; border-radius: 12px; }
                        `}</style>
                        <LocationPicker
                            defaultCenter={currentPos ? [currentPos.lat, currentPos.lng] : undefined}
                            onLocationSelect={(lat, lng) => {
                                onLocationSelect(lat, lng);
                                // Optional: You might want to auto-close or allow user to "Confirm"
                            }}
                        />
                    </div>
                    <p style={{ textAlign: 'center', color: '#64748b', fontSize: '13px', marginTop: '15px' }}>
                        Click on the map or use the auto-detect button to pinpoint your location.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default LocationPickerModal;
