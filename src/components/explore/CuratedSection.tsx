import React, { useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LocalSpot } from '../../types';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, SHADOWS } from '../../constants/theme';
import { CATEGORY_ICONS } from '../../constants/categories';
import { SpotTags } from './SpotTags';

interface CuratedSectionProps {
  spots: LocalSpot[];
  isInItinerary: (spotId: string) => boolean;
  onToggleItinerary: (spot: LocalSpot) => void;
  selectedSpotId?: string | null;
  onSelectSpot?: (spotId: string) => void;
}

function CuratedSectionComponent({
  spots,
  isInItinerary,
  onToggleItinerary,
  selectedSpotId,
  onSelectSpot,
}: CuratedSectionProps) {
  const renderItem = useCallback(
    (item: LocalSpot) => {
      const inItinerary = isInItinerary(item.id);
      const isSelected = item.id === selectedSpotId;
      const iconName = CATEGORY_ICONS[item.category] || CATEGORY_ICONS.other;

      return (
        <TouchableOpacity
          key={item.id}
          style={[styles.card, isSelected && styles.cardSelected]}
          onPress={() => onSelectSpot?.(item.id)}
          activeOpacity={0.8}
        >
          <View style={styles.iconBadge}>
            <Ionicons name={iconName} size={18} color={COLORS.primary} />
          </View>

          <View style={styles.cardBody}>
            <Text style={styles.cardName} numberOfLines={1}>
              {item.name}
            </Text>
            {item.editorial && (
              <Text style={styles.cardEditorial} numberOfLines={3}>
                {item.editorial}
              </Text>
            )}
            <SpotTags tags={item.tags} />
          </View>

          <TouchableOpacity
            style={[styles.toggleButton, inItinerary && styles.toggleButtonActive]}
            onPress={() => onToggleItinerary(item)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons
              name={inItinerary ? 'checkmark' : 'add'}
              size={18}
              color={inItinerary ? COLORS.white : COLORS.primary}
            />
          </TouchableOpacity>
        </TouchableOpacity>
      );
    },
    [isInItinerary, onToggleItinerary, selectedSpotId, onSelectSpot],
  );

  if (spots.length === 0) {
    return (
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="star" size={18} color={COLORS.accent} />
          <Text style={styles.sectionTitle}>Editor's Picks</Text>
        </View>
        <Text style={styles.empty}>No spots in this category yet.</Text>
      </View>
    );
  }

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Ionicons name="star" size={18} color={COLORS.accent} />
        <Text style={styles.sectionTitle}>Editor's Picks</Text>
        <Text style={styles.count}>{spots.length}</Text>
      </View>

      <View style={styles.list}>{spots.map(renderItem)}</View>
    </View>
  );
}

export const CuratedSection = React.memo(CuratedSectionComponent);

const styles = StyleSheet.create({
  section: {
    marginBottom: SPACING.lg,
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
  list: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.md,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.white,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    gap: SPACING.md,
    borderWidth: 1.5,
    borderColor: 'transparent',
    ...SHADOWS.medium,
  },
  cardSelected: {
    borderColor: COLORS.accent,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: BORDER_RADIUS.round,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: {
    flex: 1,
  },
  cardName: {
    fontSize: FONT_SIZES.base,
    fontWeight: '600',
    color: COLORS.gray900,
    marginBottom: SPACING.xs,
  },
  cardEditorial: {
    fontSize: FONT_SIZES.sm,
    fontStyle: 'italic',
    color: COLORS.gray600,
    lineHeight: 18,
    marginBottom: SPACING.sm,
  },
  toggleButton: {
    width: 30,
    height: 30,
    borderRadius: BORDER_RADIUS.round,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleButtonActive: {
    backgroundColor: COLORS.primary,
  },
});
