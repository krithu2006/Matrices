const EARTH_RADIUS_KM = 6371;

function toRadians(value) {
  return (value * Math.PI) / 180;
}

export function distanceKm(a, b) {
  const dLat = toRadians(b.latitude - a.latitude);
  const dLon = toRadians(b.longitude - a.longitude);
  const lat1 = toRadians(a.latitude);
  const lat2 = toRadians(b.latitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

export function detectHotspots(crimes, radiusKm = 1, minIncidents = 3) {
  const visited = new Set();
  const hotspots = [];

  crimes.forEach((crime) => {
    if (visited.has(crime.id)) return;
    const cluster = crimes.filter((candidate) => distanceKm(crime, candidate) <= radiusKm);

    if (cluster.length >= minIncidents) {
      cluster.forEach((item) => visited.add(item.id));
      const totalSeverity = cluster.reduce((sum, item) => sum + Number(item.severity || 1), 0);
      hotspots.push({
        id: `hotspot-${hotspots.length + 1}`,
        incidentCount: cluster.length,
        averageSeverity: Number((totalSeverity / cluster.length).toFixed(2)),
        latitude: cluster.reduce((sum, item) => sum + Number(item.latitude), 0) / cluster.length,
        longitude: cluster.reduce((sum, item) => sum + Number(item.longitude), 0) / cluster.length,
        crimeTypes: [...new Set(cluster.map((item) => item.crime_type))],
        areas: [...new Set(cluster.map((item) => item.area))],
        incidents: cluster.map((item) => item.id)
      });
    }
  });

  return hotspots.sort((a, b) => b.incidentCount - a.incidentCount);
}
