import React, { useMemo } from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, PROVIDER_DEFAULT, type Region } from 'react-native-maps';
import { LocalSpot } from '../../types';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../../constants/theme';

interface SpotsMiniMapProps {
  spots: LocalSpot[];
  selectedSpotId?: string | null;
}

function regionForSpots(spots: LocalSpot[]): Region | null {
  const located = spots.filter((s) => s.location);
  if (located.length === 0) return null;
  const lats = located.map((s) => s.location.lat);
  const lngs = located.map((s) => s.location.lng);
  const minLat = Math.min(...lats), maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs), maxLng = Math.max(...lngs);
  return {
    latitude: (minLat + maxLat) / 2,
    longitude: (minLng + maxLng) / 2,
    latitudeDelta: Math.max((maxLat - minLat) * 1.5, 0.012),
    longitudeDelta: Math.max((maxLng - minLng) * 1.5, 0.012),
  };
}

function SpotsMiniMapComponent({ spots, selectedSpotId }: SpotsMiniMapProps) {
  const region = useMemo(() => regionForSpots(spots), [spots]);
  if (!region) return null;

  // Non-interactive overview (pointerEvents none) so vertical scrolling passes straight
  // through to the page; the selected marker is highlighted from the list below.
  return (
    <View style={styles.wrap} pointerEvents="none">
      <MapView
        style={styles.map}
        provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : PROVIDER_DEFAULT}
        region={region}
        scrollEnabled={false}
        zoomEnabled={false}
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
    height: 190,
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
