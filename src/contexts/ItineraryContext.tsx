import React, { createContext, useContext, useState, useCallback, useEffect, useMemo, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from './AuthContext';
import { useCity } from './CityContext';
import { syncItineraries, getItineraries, itineraryFromDb } from '../services/supabase';
import { useSyncToSupabase } from '../hooks/useSyncToSupabase';
import { useNetworkStatus } from '../hooks/useNetworkStatus';
import type { Itinerary, ItineraryDbRow } from '../types';
import logger from '../utils/logger';

// Itineraries saved while signed out (also where app versions up to 1.1.1 kept everything).
const GUEST_STORAGE_KEY = '@mycorner_itineraries';

/** Each account keeps its own on-device copy, so accounts sharing a phone never mix. */
export const itineraryStorageKey = (userId?: string) =>
  userId ? `${GUEST_STORAGE_KEY}:${userId}` : GUEST_STORAGE_KEY;

async function readStored(key: string): Promise<Itinerary[]> {
  const stored = await AsyncStorage.getItem(key);
  return stored ? JSON.parse(stored) : [];
}

/**
 * Merge local and remote itineraries — last-write-wins on updated_at.
 * Local AsyncStorage writes are the primary path, so a local copy that is
 * newer than its remote counterpart always wins; remote-only itineraries
 * (saved on another device) are added.
 */
export function mergeItineraries(local: Itinerary[], remote: Itinerary[]): Itinerary[] {
  const merged = new Map<string, Itinerary>();
  for (const itinerary of local) merged.set(itinerary.id, itinerary);
  for (const itinerary of remote) {
    const existing = merged.get(itinerary.id);
    if (!existing || itinerary.updatedAt > existing.updatedAt) {
      merged.set(itinerary.id, itinerary);
    }
  }
  return Array.from(merged.values());
}

interface ItineraryContextType {
  itineraries: Itinerary[];
  cityItineraries: Itinerary[];
  saveItinerary: (itinerary: Itinerary) => void;
  deleteItinerary: (id: string) => void;
}

const ItineraryContext = createContext<ItineraryContextType | null>(null);

export function ItineraryProvider({ children }: { children: React.ReactNode }) {
  const [itineraries, setItineraries] = useState<Itinerary[]>([]);
  // Which owner ('guest' or a user id) each load has completed for. Comparing
  // against the current owner means a sign-in or sign-out can never sync one
  // owner's list while another's is still on screen.
  const [localLoadedFor, setLocalLoadedFor] = useState<string | null>(null);
  // Remote load must SUCCEED before any sync flush — otherwise a transient
  // fetch error on a fresh device could push an empty list and wipe the
  // user's cloud itineraries. Offline-created data flushes once the retry
  // (triggered by reconnect) succeeds.
  const [remoteLoadedFor, setRemoteLoadedFor] = useState<string | null>(null);
  const { selectedCity } = useCity();
  const { user } = useAuth();
  const { isConnected } = useNetworkStatus();
  const isSyncingRef = useRef(false);
  // Deleted on this device but not yet confirmed deleted in the cloud.
  const deletedIdsRef = useRef(new Set<string>());
  const isOnline = isConnected !== false;
  const userId = user?.id;
  const owner = userId ?? 'guest';
  const localLoaded = localLoadedFor === owner;
  const remoteLoaded = remoteLoadedFor === owner;

  // Persist to AsyncStorage on changes (local write first, always)
  const persist = useCallback(async (updated: Itinerary[]) => {
    try {
      await AsyncStorage.setItem(itineraryStorageKey(userId), JSON.stringify(updated));
    } catch (error) {
      logger.error('Error saving itineraries:', error);
    }
  }, [userId]);

  // Load the current owner's on-device list — primary path; cloud is a mirror.
  // Runs only when the owner changes, never on connectivity changes. On sign-in,
  // anything saved while signed out moves into the account.
  useEffect(() => {
    let isMounted = true;

    // A returning account must re-read the cloud before it may write to it.
    setRemoteLoadedFor(null);
    deletedIdsRef.current.clear();

    const load = async () => {
      let loaded: Itinerary[] = [];
      try {
        const guest = await readStored(GUEST_STORAGE_KEY);
        if (userId) {
          loaded = mergeItineraries(await readStored(itineraryStorageKey(userId)), guest);
          if (!isMounted) return;
          if (guest.length > 0) {
            await AsyncStorage.setItem(itineraryStorageKey(userId), JSON.stringify(loaded));
            await AsyncStorage.removeItem(GUEST_STORAGE_KEY);
          }
        } else {
          loaded = guest;
        }
      } catch (error) {
        logger.error('Error loading itineraries:', error);
      }
      if (!isMounted) return;
      setItineraries(loaded);
      setLocalLoadedFor(owner);
    };

    load();
    return () => { isMounted = false; };
  }, [userId, owner]);

  // Once the on-device list is in place, merge in the cloud copy by LWW.
  // Re-runs on reconnect until the first successful load (retry path), and not
  // after it, so an itinerary deleted offline is not brought back on reconnect.
  useEffect(() => {
    if (!userId || !localLoaded || remoteLoaded || !isOnline) return;
    let isMounted = true;

    const loadRemote = async () => {
      isSyncingRef.current = true;
      logger.log('Loading itineraries from Supabase...');

      try {
        const { data, error } = await getItineraries(userId);
        if (!isMounted) return;
        if (!error && data) {
          const remote = (data as ItineraryDbRow[]).map(itineraryFromDb);
          setItineraries((prev) => {
            const merged = mergeItineraries(prev, remote);
            persist(merged);
            return merged;
          });
          setRemoteLoadedFor(userId);
          logger.log('Itineraries loaded');
        } else if (error) {
          logger.error('Error loading itineraries from Supabase:', error);
        }
      } catch (error) {
        logger.error('Error loading itineraries from Supabase:', error);
      } finally {
        isSyncingRef.current = false;
      }
    };

    loadRemote();
    return () => { isMounted = false; };
  }, [userId, localLoaded, remoteLoaded, isOnline, persist]);

  // Flush to Supabase when a session is available; offline writes are marked
  // pending and flushed on reconnect (syncQueue pattern). Gated on a
  // successful remote load so a failed fetch can never wipe cloud data.
  useSyncToSupabase(
    itineraries,
    useCallback(
      async () => {
        const deletedIds = Array.from(deletedIdsRef.current);
        const result = await syncItineraries(userId ?? '', itineraries, deletedIds);
        if (!result.error) deletedIds.forEach((id) => deletedIdsRef.current.delete(id));
        return result;
      },
      [userId, itineraries]
    ),
    'itineraries',
    {
      userId,
      dataLoaded: localLoaded && remoteLoaded,
      isSyncing: isSyncingRef,
      isOnline,
    }
  );

  const saveItinerary = useCallback((itinerary: Itinerary) => {
    setItineraries((prev) => {
      const existing = prev.findIndex((i) => i.id === itinerary.id);
      let updated: Itinerary[];
      if (existing >= 0) {
        updated = [...prev];
        updated[existing] = { ...itinerary, updatedAt: Date.now() };
      } else {
        updated = [...prev, { ...itinerary, createdAt: Date.now(), updatedAt: Date.now() }];
      }
      persist(updated);
      return updated;
    });
  }, [persist]);

  const deleteItinerary = useCallback((id: string) => {
    if (userId) deletedIdsRef.current.add(id);
    setItineraries((prev) => {
      const updated = prev.filter((i) => i.id !== id);
      persist(updated);
      return updated;
    });
  }, [persist, userId]);

  const cityItineraries = useMemo(
    () => itineraries.filter((i) => i.cityId === selectedCity.id),
    [itineraries, selectedCity.id],
  );

  const value = useMemo(
    () => ({ itineraries, cityItineraries, saveItinerary, deleteItinerary }),
    [itineraries, cityItineraries, saveItinerary, deleteItinerary],
  );

  return (
    <ItineraryContext.Provider value={value}>
      {children}
    </ItineraryContext.Provider>
  );
}

export function useItineraries() {
  const context = useContext(ItineraryContext);
  if (!context) {
    throw new Error('useItineraries must be used within an ItineraryProvider');
  }
  return context;
}
