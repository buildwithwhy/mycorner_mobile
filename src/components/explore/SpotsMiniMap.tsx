import React, { useMemo, useRef, useEffect } from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, PROVIDER_DEFAULT, type Region } from 'react-native-maps';
import { LocalSpot } from '../../types';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../../constants/theme';

interface SpotsMiniMapProps {
  spots: LocalSpot[];
  selectedSpotId?: string | null;
  onSelectSpot?: (spotId: string) => void;
}

function regionForSpots(spots: LocalSpot[]): Region | null {
  const located = spots.filter(
    (s) => s.location && Number.isFinite(s.location.lat) && Number.isFinite(s.location.lng) &&
      (s.location.lat !== 0 || s.location.lng !== 0),
  );
  if (located.length === 0) return null;
  const lats = located.map((s) => s.location.lat);
  const lngs = located.map((s) => s.location.lng);
  const minLat = Math.min(...lats), maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs), maxLng = Math.max(...lngs);
  return {
    latitude: (minLat + maxLat) / 2,
    longitude: (minLng + maxLng) / 2,
    latitudeDelta: Math.max((maxLat - minLat) * 1.5, 0.01),
    longitudeDelta: Math.max((maxLng - minLng) * 1.5, 0.01),
  };
}

function SpotsMiniMapComponent({ spots, selectedSpotId, onSelectSpot }: SpotsMiniMapProps) {
  const mapRef = useRef<MapView>(null);
  const region = useMemo(() => regionForSpots(spots), [spots]);
  const initialRegion = useRef<Region | null>(region);

  // Re-fit when the spot set changes (e.g. the category filter) — animate rather than control
  // the region prop, so the user's own pan/zoom isn't reset every render.
  useEffect(() => {
    if (region) mapRef.current?.animateToRegion(region, 350);
  }, [region]);

  if (!initialRegion.current) return null;

  return (
    <View style={styles.wrap}>
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : PROVIDER_DEFAULT}
        initialRegion={initialRegion.current}
        zoomEnabled
        scrollEnabled
        pitchEnabled={false}
        rotateEnabled={false}
        toolbarEnabled={false}
      >
        {spots.map((spot) =>
          spot.location ? (
            <Marker
              key={spot.id}
              coordinate={{ latitude: spot.location.lat, longitude: spot.location.lng }}
              title={spot.name}
              pinColor={spot.id === selectedSpotId ? COLORS.accent : COLORS.primary}
              onPress={() => onSelectSpot?.(spot.id)}
            />
          ) : null,
        )}
      </MapView>
    </View>
  );
}

export const SpotsMiniMap = React.memo(SpotsMiniMapComponent);

const styles = StyleSheet.create({
  wrap: {
    height: 200,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    overflow: 'hidden',
    ...SHADOWS.medium,
  },
  map: {
    flex: 1,
  },
});
