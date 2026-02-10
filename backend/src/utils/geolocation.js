// Utility to calculate distance between two coordinates in Kilometers
// Uses Haversine formula
// Point 1: (lat1, lon1), Point 2: (lat2, lon2)

const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const toRad = count => {
        return (count * Math.PI) / 180;
    };

    const R = 6371; // Radius of Earth in KM
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(lat1)) *
        Math.cos(toRad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;

    return distance; // Distance in KM
};

module.exports = calculateDistance;
