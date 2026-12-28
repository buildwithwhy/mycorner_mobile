import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LocalSpot } from '../../types';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, SHADOWS } from '../../constants/theme';
import { CATEGORY_ICONS } from '../../constants/categories';
import { SpotTags } from './SpotTags';

interface CuratedSpotCardProps {
  spot: LocalSpot;
  selected: boolean;
  inItinerary: boolean;
  onPress: (spot: LocalSpot) => void;
  onToggleItinerary: (spot: LocalSpot) => void;
}

function CuratedSpotCardComponent({
  spot,
  selected,
  inItinerary,
  onPress,
  onToggleItinerary,
}: CuratedSpotCardProps) {
  const iconName = CATEGORY_ICONS[spot.category] || CATEGORY_ICONS.other;

  return (
    <TouchableOpacity
      style={[styles.card, selected && styles.cardSelected]}
      onPress={() => onPress(spot)}
      activeOpacity={0.8}
    >
      <View style={styles.iconBadge}>
        <Ionicons name={iconName} size={18} color={COLORS.primary} />
      </View>

      <View style={styles.cardBody}>
        <Text style={styles.cardName} numberOfLines={1}>
          {spot.name}
        </Text>
        {spot.editorial && (
          <Text style={styles.cardEditorial} numberOfLines={3}>
            {spot.editorial}
          </Text>
        )}
        <SpotTags tags={spot.tags} />
      </View>

      <TouchableOpacity
        style={[styles.toggleButton, inItinerary && styles.toggleButtonActive]}
        onPress={() => onToggleItinerary(spot)}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        accessibilityRole="button"
        accessibilityLabel={inItinerary ? `Remove ${spot.name} from itinerary` : `Add ${spot.name} to itinerary`}
      >
        <Ionicons
          name={inItinerary ? 'checkmark' : 'add'}
          size={18}
          color={inItinerary ? COLORS.white : COLORS.primary}
        />
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

export const CuratedSpotCard = React.memo(CuratedSpotCardComponent);

const styles = StyleSheet.create({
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
