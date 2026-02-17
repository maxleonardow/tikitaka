function haversineSQL(lat, lng, distanceKm, latCol = 'location_lat', lngCol = 'location_lng') {
  return `(6371 * acos(
    cos(radians(${parseFloat(lat)})) * cos(radians(${latCol})) *
    cos(radians(${lngCol}) - radians(${parseFloat(lng)})) +
    sin(radians(${parseFloat(lat)})) * sin(radians(${latCol}))
  )) <= ${parseFloat(distanceKm)}`;
}

function haversineDistance(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

module.exports = { haversineSQL, haversineDistance };
