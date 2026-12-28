import React, { useState, useCallback, useRef } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRoute, useNavigation } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSpots } from '../hooks/useLocalSpots';
import { useItinerary } from '../hooks/useItinerary';
import { CategoryChips } from '../components/explore/CategoryChips';
import { CuratedSpotCard } from '../components/explore/CuratedSpotCard';
import { SpotsMiniMap } from '../components/explore/SpotsMiniMap';
import { NeighborhoodExploreSummary } from '../components/explore/NeighborhoodExploreSummary';
import { EventsSection } from '../components/explore/EventsSection';
import { ShowcaseSection } from '../components/explore/ShowcaseSection';
import { getEvents } from '../data/events';
import { getShowcases } from '../data/showcases';
import { useStatusComparison } from '../contexts/StatusComparisonContext';
import { getExploreSummary } from '../data/exploreSummaries';
import { ItineraryBar } from '../components/explore/ItineraryBar';
import { ItineraryView } from '../components/explore/ItineraryView';
import { shareItinerary } from '../utils/sharing';
import { useItineraries } from '../contexts/AppContext';
import { useToast } from '../contexts/ToastContext';
import { COLORS, SPACING, FONT_SIZES } from '../constants/theme';
import type { LocalSpot } from '../types';

export default function ExploreScreen() {
  const insets = useSafeAreaInsets();
  const route = useRoute<RouteProp<RootStackParamList, 'Explore'>>();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { neighborhood } = route.params;
  const [showItinerary, setShowItinerary] = useState(false);
  const [selectedSpotId, setSelectedSpotId] = useState<string | null>(null);
  const listRef = useRef<FlatList<LocalSpot>>(null);
  const { saveItinerary: persistItinerary } = useItineraries();
  const { showToast } = useToast();

  const { status: neighborhoodStatuses } = useStatusComparison();

  const {
    curatedSpots,
    selectedCategory,
    setSelectedCategory,
  } = useLocalSpots(neighborhood.id);

  const {
    stops,
    addStop,
    removeStop,
    clearItinerary,
    optimizeRoute,
    isInItinerary,
    totalWalkTime,
    totalDistance,
  } = useItinerary();

  const exploreSummary = getExploreSummary(neighborhood.id);
  // Resident of the active neighborhood sees community sections inline;
  // visitors get the collapsed teaser inside each section.
  const isResident = neighborhoodStatuses[neighborhood.id] === 'living_here';
  const events = getEvents(neighborhood.id);
  const showcases = getShowcases(neighborhood.id);

  const handleToggleItinerary = useCallback((spot: LocalSpot) => {
    if (isInItinerary(spot.id)) {
      removeStop(spot.id);
    } else {
      addStop(spot);
    }
  }, [isInItinerary, addStop, removeStop]);

  // Tapping a marker on the map selects the spot and scrolls its card into view.
  const handleSelectFromMap = useCallback((spotId: string) => {
    setSelectedSpotId(spotId);
    const index = curatedSpots.findIndex((s) => s.id === spotId);
    if (index >= 0) {
      listRef.current?.scrollToIndex({ index, viewPosition: 0.35, animated: true });
    }
  }, [curatedSpots]);

  const handleSelectCard = useCallback((spot: LocalSpot) => {
    setSelectedSpotId((prev) => (prev === spot.id ? null : spot.id));
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: LocalSpot }) => (
      <View style={styles.cardWrap}>
        <CuratedSpotCard
          spot={item}
          selected={item.id === selectedSpotId}
          inItinerary={isInItinerary(item.id)}
          onPress={handleSelectCard}
          onToggleItinerary={handleToggleItinerary}
        />
      </View>
    ),
    [selectedSpotId, isInItinerary, handleSelectCard, handleToggleItinerary],
  );

  const handleShareItinerary = useCallback(() => {
    shareItinerary(
      {
        id: '',
        neighborhoodId: neighborhood.id,
        cityId: neighborhood.cityId,
        name: `${neighborhood.name} Day Out`,
        stops,
        totalWalkTime,
        totalDistance,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      },
      neighborhood.name,
      neighborhood.id,
    );
  }, [neighborhood, stops, totalWalkTime, totalDistance]);

  const handleSaveItinerary = useCallback(() => {
    if (stops.length === 0) return;
    persistItinerary({
      id: `${neighborhood.id}-${Date.now()}`,
      neighborhoodId: neighborhood.id,
      cityId: neighborhood.cityId,
      name: `${neighborhood.name} Day Out`,
      stops,
      totalWalkTime,
      totalDistance,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
    showToast('Itinerary saved', 'checkmark-circle');
  }, [neighborhood, stops, totalWalkTime, totalDistance, persistItinerary, showToast]);

  const handleClear = useCallback(() => {
    clearItinerary();
    setShowItinerary(false);
  }, [clearItinerary]);

  const listHeader = (
    <>
      {exploreSummary && <NeighborhoodExploreSummary summary={exploreSummary} />}

      {/* Overview map of the curated spots */}
      <SpotsMiniMap
        spots={curatedSpots}
        selectedSpotId={selectedSpotId}
        onSelectSpot={handleSelectFromMap}
      />

      {/* Editor's Picks header */}
      <View style={styles.sectionHeader}>
        <Ionicons name="star" size={18} color={COLORS.accent} />
        <Text style={styles.sectionTitle}>Editor's Picks</Text>
        {curatedSpots.length > 0 && <Text style={styles.count}>{curatedSpots.length}</Text>}
      </View>
      {curatedSpots.length === 0 && (
        <Text style={styles.empty}>No spots in this category yet.</Text>
      )}
    </>
  );

  const listFooter = (
    <>
      {/* Community: Local Events */}
      <EventsSection events={events} isResident={isResident} />

      {/* Community: Local Business Showcases */}
      <ShowcaseSection showcases={showcases} isResident={isResident} />

      {/* Bottom spacing for itinerary bar */}
      <View style={{ height: stops.length > 0 ? 120 : SPACING.xxxl }} />
    </>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + SPACING.md }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          accessibilityLabel="Go back"
          accessibilityRole="button"
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>
        <View style={styles.headerText}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            Explore {neighborhood.name}
          </Text>
          <Text style={styles.headerSubtitle}>{neighborhood.borough}</Text>
        </View>
        <View style={styles.headerSpacer} />
      </View>

      {/* Category Filter */}
      <View style={styles.chipBar}>
        <CategoryChips
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />
      </View>

      {/* Content */}
      <FlatList
        ref={listRef}
        data={curatedSpots}
        renderItem={renderItem}
        keyExtractor={(s) => s.id}
        ListHeaderComponent={listHeader}
        ListFooterComponent={listFooter}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        onScrollToIndexFailed={({ index, averageItemLength }) => {
          listRef.current?.scrollToOffset({ offset: averageItemLength * index, animated: true });
          setTimeout(() => {
            if (curatedSpots.length > index) {
              listRef.current?.scrollToIndex({ index, viewPosition: 0.35, animated: true });
            }
          }, 250);
        }}
      />

      {/* Itinerary Bar */}
      <ItineraryBar
        stopCount={stops.length}
        totalWalkTime={totalWalkTime}
        onPress={() => setShowItinerary(true)}
      />

      {/* Itinerary Full View */}
      <ItineraryView
        visible={showItinerary}
        onClose={() => setShowItinerary(false)}
        stops={stops}
        totalWalkTime={totalWalkTime}
        totalDistance={totalDistance}
        neighborhoodName={neighborhood.name}
        onRemoveStop={removeStop}
        onOptimize={optimizeRoute}
        onShare={handleShareItinerary}
        onSave={handleSaveItinerary}
        onClear={handleClear}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.gray50,
  },
  header: {
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: SPACING.lg,
    paddingHorizontal: SPACING.lg,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  headerSubtitle: {
    fontSize: FONT_SIZES.sm,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  headerSpacer: {
    width: 40,
  },
  chipBar: {
    backgroundColor: COLORS.white,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray200,
  },
  listContent: {
    paddingTop: SPACING.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.gray900,
  },
  count: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '600',
    color: COLORS.gray500,
  },
  empty: {
    paddingHorizontal: SPACING.lg,
    fontSize: FONT_SIZES.sm,
    color: COLORS.gray500,
  },
  cardWrap: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
  },
});
