import { supabase } from './client';
import { TABLE_NAMES } from './tables';
import { itineraryToDb, itineraryFromDb } from './transformers';
import type { Itinerary, ItineraryDbRow } from '../../types';

/**
 * Sync the local itinerary list to Supabase: every current itinerary is
 * upserted, and only the ones deleted on this device are removed remotely.
 * Rows this device has never seen (saved on another phone or tablet since the
 * last load) are left alone.
 */
export const syncItineraries = async (
  userId: string,
  itineraries: Itinerary[],
  deletedIds: string[] = []
) => {
  if (itineraries.length > 0) {
    const rows = itineraries.map((itinerary) => itineraryToDb(itinerary, userId));
    const { error } = await supabase
      .from(TABLE_NAMES.ITINERARIES)
      .upsert(rows, { onConflict: 'user_id,itinerary_id' });
    if (error) return { error };
  }

  if (deletedIds.length === 0) return { error: null };
  const { error } = await supabase
    .from(TABLE_NAMES.ITINERARIES)
    .delete()
    .eq('user_id', userId)
    .in('itinerary_id', deletedIds);
  return { error };
};

export const getItineraries = async (userId: string) => {
  const { data, error } = await supabase
    .from(TABLE_NAMES.ITINERARIES)
    .select(
      'itinerary_id, neighborhood_id, city_id, name, stops, total_walk_time, total_distance, client_updated_at'
    )
    .eq('user_id', userId);
  return { data: data as ItineraryDbRow[] | null, error };
};
