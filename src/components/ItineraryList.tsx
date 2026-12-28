import React, { useMemo } from 'react';
import { Alert, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { useCity, useItineraries } from '../contexts/AppContext';
import { useAuth } from '../contexts/AuthContext';
import { useFeatureAccess } from '../hooks/useFeatureAccess';
import { getNeighborhoodById } from '../data/neighborhoods';
import { cities } from '../data/cities';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../constants/theme';
import type { Itinerary } from '../types';
import EmptyState from './EmptyState';
import Button from './Button';
import { Body, Caption } from './Typography';

/** Saved itineraries for the selected city: open, edit or delete. */
export default function ItineraryList() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { itineraries, cityItineraries, deleteItinerary } = useItineraries();
  const { selectedCity } = useCity();
  const { session } = useAuth();
  const { isLimitExceeded } = useFeatureAccess();
  const atLimit = isLimitExceeded('unlimited_itineraries', itineraries.length);

  const sorted = useMemo(
    () => [...cityItineraries].sort((a, b) => b.updatedAt - a.updatedAt),
    [cityItineraries],
  );

  const chooseNeighborhood = () => navigation.navigate('Main', { screen: 'Home' });

  const open = (itinerary: Itinerary) => {
    const neighborhood = getNeighborhoodById(itinerary.neighborhoodId);
    if (!neighborhood) {
      Alert.alert('Not available', 'This neighborhood is no longer in MyCorner.');
      return;
    }
    navigation.navigate('Explore', { neighborhood, itineraryId: itinerary.id });
  };

  const confirmDelete = (itinerary: Itinerary) => {
    Alert.alert('Delete this itinerary?', itinerary.name, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteItinerary(itinerary.id) },
    ]);
  };

  // Plans for the other city would otherwise look lost.
  if (sorted.length === 0 && itineraries.length > 0) {
    const elsewhere = cities.filter((c) => itineraries.some((i) => i.cityId === c.id)).map((c) => c.name);
    return (
      <EmptyState
        icon="walk-outline"
        title={`No itineraries in ${selectedCity.name}`}
        message={`You have ${itineraries.length} saved in ${elsewhere.join(' and ')}. Switch city at the top of Home to see ${itineraries.length === 1 ? 'it' : 'them'}.`}
        actionLabel="Go to Home"
        onAction={chooseNeighborhood}
      />
    );
  }

  if (sorted.length === 0) {
    return (
      <EmptyState
        icon="walk-outline"
        title="No itineraries yet"
        message="Pick a neighborhood, tap Explore, and add the spots you like. Your saved plans will be here."
        actionLabel="Choose a neighborhood"
        onAction={chooseNeighborhood}
      />
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      {sorted.map((itinerary) => (
        <View key={itinerary.id} style={styles.card}>
          <TouchableOpacity
            style={styles.main}
            onPress={() => open(itinerary)}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={`Open ${itinerary.name}`}
          >
            <View style={styles.icon}>
              <Ionicons name="walk" size={22} color={COLORS.primary} />
            </View>
            <View style={styles.text}>
              <Body style={styles.name}>{itinerary.name}</Body>
              <Caption color={COLORS.gray500}>
                {itinerary.stops.length} {itinerary.stops.length === 1 ? 'stop' : 'stops'}
                {itinerary.totalWalkTime ? `, ${itinerary.totalWalkTime} walk` : ''}
              </Caption>
              <Caption color={COLORS.gray500} numberOfLines={2} style={styles.stops}>
                {itinerary.stops.map((s) => s.spot.name).join(', ')}
              </Caption>
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => confirmDelete(itinerary)}
            accessibilityRole="button"
            accessibilityLabel={`Delete ${itinerary.name}`}
          >
            <Ionicons name="trash-outline" size={18} color={COLORS.gray400} />
          </TouchableOpacity>
        </View>
      ))}

      <Button title="Plan another day out" variant="outline" onPress={chooseNeighborhood} />

      {atLimit && (
        <TouchableOpacity
          onPress={() => navigation.navigate('Paywall', { source: 'itinerary_limit' })}
          accessibilityRole="button"
        >
          <Caption color={COLORS.primary} align="center" style={styles.limitHint}>
            The free plan keeps 1 saved itinerary. Upgrade for unlimited.
          </Caption>
        </TouchableOpacity>
      )}

      {!session && (
        <Caption color={COLORS.gray500} align="center" style={styles.signInHint}>
          These are saved on this phone. Sign in to keep them on your account.
        </Caption>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: SPACING.lg,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.gray100,
    marginBottom: SPACING.md,
    ...SHADOWS.small,
  },
  main: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
    padding: SPACING.lg,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    flex: 1,
  },
  name: {
    fontWeight: '600',
    marginBottom: 2,
  },
  stops: {
    marginTop: SPACING.xs,
  },
  deleteButton: {
    padding: SPACING.lg,
  },
  limitHint: {
    marginTop: SPACING.md,
    paddingVertical: SPACING.sm,
    fontWeight: '600',
  },
  signInHint: {
    marginTop: SPACING.lg,
  },
});
