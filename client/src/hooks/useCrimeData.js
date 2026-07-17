import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../api/client.js';

const emptyStats = { total: 0, byType: [], byArea: [], byMonth: [] };

export function useCrimeData(filters, enabled) {
  const [crimes, setCrimes] = useState([]);
  const [stats, setStats] = useState(emptyStats);
  const [hotspots, setHotspots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const query = useMemo(() => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    return params.toString();
  }, [filters]);

  const refresh = useCallback(async () => {
    if (!enabled) return;
    setLoading(true);
    setError('');
    try {
      const suffix = query ? `?${query}` : '';
      const [crimeData, statData, hotspotData] = await Promise.all([
        api(`/crimes${suffix}`),
        api(`/crimes/stats${suffix}`),
        api(`/crimes/hotspots${suffix}`)
      ]);
      setCrimes(crimeData.crimes);
      setStats(statData);
      setHotspots(hotspotData.hotspots);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [enabled, query]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { crimes, stats, hotspots, loading, error, refresh, query };
}
