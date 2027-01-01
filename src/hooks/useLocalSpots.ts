import { useState, useMemo } from 'react';
import type { LocalSpot, SpotCategory } from '../types';
import { getCuratedSpots } from '../data/curatedSpots';

// Explore shows hand-curated "Editor's Pick" spots only. (The old Google Places "Nearby"
// section was removed — it searched a fixed neighborhood centre, not the user's location, so
// it was static, redundant with the curated picks, and spent Places API calls.)
interface UseLocalSpotsReturn {
  curatedSpots: LocalSpot[];
  selectedCategory: SpotCategory | 'all';
  setSelectedCategory: (cat: SpotCategory | 'all') => void;
}

export function useLocalSpots(neighborhoodId: string): UseLocalSpotsReturn {
  const [selectedCategory, setSelectedCategory] = useState<SpotCategory | 'all'>('all');

  const allCuratedSpots = useMemo(
    () => getCuratedSpots(neighborhoodId),
    [neighborhoodId],
  );

  const curatedSpots = useMemo(() => {
    if (selectedCategory === 'all') return allCuratedSpots;
    return allCuratedSpots.filter((s) => s.category === selectedCategory);
  }, [allCuratedSpots, selectedCategory]);

  return { curatedSpots, selectedCategory, setSelectedCategory };
}
