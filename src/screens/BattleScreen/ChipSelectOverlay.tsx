/**
 * ChipSelectOverlay - MMBN-style chip selection modal
 * 
 * Full screen overlay with:
 * - Left: Chip pool (5 chips in column)
 * - Right: Selected chips queue
 * - Bottom: OK/ADD buttons
 * - Highlights compatible chips based on selection rules
 */

import React, { useMemo, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ScrollView,
} from "react-native";
import type { ChipInstance } from "@/types/chip";
import { canSelectChip } from "@/game/battle/BattleContext";

// ============================================================================
// Types
// ============================================================================

interface ChipSelectOverlayProps {
  /** Available chips to select from */
  chipPool: ChipInstance[];
  /** Indices of currently selected chips */
  selectedIndices: number[];
  /** Callback when chip is tapped */
  onSelect: (index: number) => void;
  /** Callback when chip is deselected */
  onDeselect: (index: number) => void;
  /** Callback when OK is pressed */
  onConfirm: () => void;
  /** Callback when selection is skipped */
  onSkip: () => void;
}

// ============================================================================
// Constants
// ============================================================================

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

// MMBN GBA color palette - vibrant chip select screen
const COLORS = {
  // Background
  overlayBg: "rgba(10, 10, 30, 0.95)",
  panelBg: "#1a1a3e",
  panelBorder: "#4a4a8e",
  
  // Chip cards
  chipBg: "#2a2a5e",
  chipBgSelected: "#3a5a8e",
  chipBgDisabled: "#1a1a2e",
  chipBorder: "#5a5a9e",
  chipBorderSelected: "#7ab8ff",
  chipBorderDisabled: "#3a3a5e",
  
  // Element colors
  elementFire: "#ff6b35",
  elementAqua: "#4fc3f7",
  elementElec: "#ffd54f",
  elementWood: "#81c784",
  elementNull: "#9e9e9e",
  
  // Text
  textPrimary: "#ffffff",
  textSecondary: "#aaaacc",
  textDisabled: "#666688",
  textShadow: "#000000",
  
  // Buttons
  buttonOk: "#22c55e",
  buttonOkBorder: "#16a34a",
  buttonSkip: "#6366f1",
  buttonSkipBorder: "#4f46e5",
  
  // Code badge
  codeBg: "#3a3a6e",
  codeText: "#ffffff",
};

// ============================================================================
// Chip Card Component
// ============================================================================

interface ChipCardProps {
  chip: ChipInstance;
  index: number;
  isSelected: boolean;
  isCompatible: boolean;
  onPress: () => void;
}

const ChipCard: React.FC<ChipCardProps> = ({
  chip,
  index,
  isSelected,
  isCompatible,
  onPress,
}) => {
  // Element color
  const elementColor = useMemo(() => {
    switch (chip.chip.element) {
      case "Fire": return COLORS.elementFire;
      case "Aqua": return COLORS.elementAqua;
      case "Elec": return COLORS.elementElec;
      case "Wood": return COLORS.elementWood;
      default: return COLORS.elementNull;
    }
  }, [chip.chip.element]);

  // Card styling based on state
  const cardStyle = useMemo(() => {
    if (isSelected) {
      return {
        backgroundColor: COLORS.chipBgSelected,
        borderColor: COLORS.chipBorderSelected,
        opacity: 1,
      };
    }
    if (!isCompatible) {
      return {
        backgroundColor: COLORS.chipBgDisabled,
        borderColor: COLORS.chipBorderDisabled,
        opacity: 0.5,
      };
    }
    return {
      backgroundColor: COLORS.chipBg,
      borderColor: COLORS.chipBorder,
      opacity: 1,
    };
  }, [isSelected, isCompatible]);

  return (
    <TouchableOpacity
      style={[styles.chipCard, cardStyle]}
      onPress={onPress}
      disabled={!isCompatible && !isSelected}
      activeOpacity={0.7}
    >
      {/* Element indicator bar */}
      <View style={[styles.elementBar, { backgroundColor: elementColor }]} />

      {/* Chip content */}
      <View style={styles.chipContent}>
        {/* Chip icon placeholder */}
        <View style={[styles.chipIcon, { borderColor: elementColor }]}>
          <Text style={styles.chipIconText}>
            {chip.chip.name.slice(0, 2).toUpperCase()}
          </Text>
        </View>

        {/* Chip info */}
        <View style={styles.chipInfo}>
          <Text
            style={[
              styles.chipName,
              !isCompatible && !isSelected && styles.textDisabled,
            ]}
            numberOfLines={1}
          >
            {chip.chip.name}
          </Text>
          
          {/* Damage */}
          {chip.chip.baseDamage > 0 && (
            <Text
              style={[
                styles.chipDamage,
                !isCompatible && !isSelected && styles.textDisabled,
              ]}
            >
              {chip.chip.baseDamage} DMG
            </Text>
          )}
        </View>

        {/* Code badge */}
        <View style={styles.codeBadge}>
          <Text style={styles.codeText}>{chip.code}</Text>
        </View>
      </View>

      {/* Selection indicator */}
      {isSelected && (
        <View style={styles.selectedIndicator}>
          <Text style={styles.selectedCheck}>✓</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

// ============================================================================
// Selected Chip Preview
// ============================================================================

interface SelectedChipPreviewProps {
  chip: ChipInstance;
  position: number;
}

const SelectedChipPreview: React.FC<SelectedChipPreviewProps> = ({
  chip,
  position,
}) => {
  const elementColor = useMemo(() => {
    switch (chip.chip.element) {
      case "Fire": return COLORS.elementFire;
      case "Aqua": return COLORS.elementAqua;
      case "Elec": return COLORS.elementElec;
      case "Wood": return COLORS.elementWood;
      default: return COLORS.elementNull;
    }
  }, [chip.chip.element]);

  return (
    <View style={[styles.selectedChip, { borderColor: elementColor }]}>
      <Text style={styles.selectedPosition}>{position}</Text>
      <Text style={styles.selectedName} numberOfLines={1}>
        {chip.chip.name.slice(0, 4)}
      </Text>
    </View>
  );
};

// ============================================================================
// Main ChipSelectOverlay Component
// ============================================================================

export const ChipSelectOverlay: React.FC<ChipSelectOverlayProps> = ({
  chipPool,
  selectedIndices,
  onSelect,
  onDeselect,
  onConfirm,
  onSkip,
}) => {
  // Get selected chips for compatibility checking
  const selectedChips = useMemo(() => {
    return selectedIndices
      .map((i) => chipPool[i])
      .filter((c): c is ChipInstance => c !== undefined);
  }, [chipPool, selectedIndices]);

  // Check if a chip is compatible with current selection
  const isChipCompatible = useCallback(
    (chip: ChipInstance, index: number): boolean => {
      // Already selected chips are always "compatible" (can be deselected)
      if (selectedIndices.includes(index)) {
        return true;
      }
      // Max 5 chips
      if (selectedIndices.length >= 5) {
        return false;
      }
      return canSelectChip(chip, selectedChips);
    },
    [selectedIndices, selectedChips]
  );

  // Handle chip press
  const handleChipPress = useCallback(
    (index: number) => {
      if (selectedIndices.includes(index)) {
        onDeselect(index);
      } else {
        onSelect(index);
      }
    },
    [selectedIndices, onSelect, onDeselect]
  );

  return (
    <View style={styles.overlay}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>CHIP SELECT</Text>
        <Text style={styles.headerSubtitle}>
          {selectedIndices.length}/5 chips selected
        </Text>
      </View>

      {/* Main content */}
      <View style={styles.content}>
        {/* Left panel: Chip pool */}
        <View style={styles.poolPanel}>
          <Text style={styles.panelTitle}>CHIP POOL</Text>
          <ScrollView
            style={styles.poolScroll}
            showsVerticalScrollIndicator={false}
          >
            {chipPool.map((chip, index) => (
              <ChipCard
                key={`pool-${index}`}
                chip={chip}
                index={index}
                isSelected={selectedIndices.includes(index)}
                isCompatible={isChipCompatible(chip, index)}
                onPress={() => handleChipPress(index)}
              />
            ))}
            
            {chipPool.length === 0 && (
              <Text style={styles.emptyText}>No chips available</Text>
            )}
          </ScrollView>
        </View>

        {/* Right panel: Selected chips */}
        <View style={styles.selectedPanel}>
          <Text style={styles.panelTitle}>SELECTED</Text>
          <View style={styles.selectedList}>
            {selectedChips.map((chip, index) => (
              <SelectedChipPreview
                key={`selected-${index}`}
                chip={chip}
                position={index + 1}
              />
            ))}
            
            {/* Empty slots */}
            {Array.from({ length: 5 - selectedChips.length }).map((_, i) => (
              <View key={`empty-${i}`} style={styles.emptySlot}>
                <Text style={styles.emptySlotText}>-</Text>
              </View>
            ))}
          </View>

          {/* Selection rules hint */}
          <View style={styles.rulesHint}>
            <Text style={styles.rulesText}>
              Select chips with same{"\n"}NAME or CODE
            </Text>
          </View>
        </View>
      </View>

      {/* Bottom buttons */}
      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={[styles.button, styles.skipButton]}
          onPress={onSkip}
          activeOpacity={0.7}
        >
          <Text style={styles.buttonText}>SKIP</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.okButton]}
          onPress={onConfirm}
          activeOpacity={0.7}
        >
          <Text style={styles.buttonText}>OK</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

// ============================================================================
// Styles
// ============================================================================

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: COLORS.overlayBg,
    padding: 16,
  },

  // Header
  header: {
    alignItems: "center",
    marginBottom: 12,
  },
  headerTitle: {
    color: COLORS.textPrimary,
    fontSize: 24,
    fontWeight: "bold",
    textShadowColor: COLORS.textShadow,
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 2,
    letterSpacing: 2,
  },
  headerSubtitle: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 4,
  },

  // Content
  content: {
    flex: 1,
    flexDirection: "row",
    gap: 12,
  },

  // Pool panel
  poolPanel: {
    flex: 2,
    backgroundColor: COLORS.panelBg,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: COLORS.panelBorder,
    padding: 8,
  },
  panelTitle: {
    color: COLORS.textPrimary,
    fontSize: 12,
    fontWeight: "bold",
    marginBottom: 8,
    textAlign: "center",
    letterSpacing: 1,
  },
  poolScroll: {
    flex: 1,
  },

  // Chip card
  chipCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 6,
    borderWidth: 2,
    marginBottom: 6,
    overflow: "hidden",
  },
  elementBar: {
    width: 4,
    height: "100%",
  },
  chipContent: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
  },
  chipIcon: {
    width: 36,
    height: 36,
    borderRadius: 4,
    borderWidth: 2,
    backgroundColor: COLORS.panelBg,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 8,
  },
  chipIconText: {
    color: COLORS.textPrimary,
    fontSize: 12,
    fontWeight: "bold",
  },
  chipInfo: {
    flex: 1,
  },
  chipName: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: "bold",
  },
  chipDamage: {
    color: COLORS.textSecondary,
    fontSize: 10,
    marginTop: 2,
  },
  codeBadge: {
    backgroundColor: COLORS.codeBg,
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginLeft: 8,
  },
  codeText: {
    color: COLORS.codeText,
    fontSize: 14,
    fontWeight: "bold",
  },
  selectedIndicator: {
    position: "absolute",
    top: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.buttonOk,
    alignItems: "center",
    justifyContent: "center",
  },
  selectedCheck: {
    color: COLORS.textPrimary,
    fontSize: 12,
    fontWeight: "bold",
  },
  textDisabled: {
    color: COLORS.textDisabled,
  },

  // Selected panel
  selectedPanel: {
    flex: 1,
    backgroundColor: COLORS.panelBg,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: COLORS.panelBorder,
    padding: 8,
  },
  selectedList: {
    flex: 1,
    gap: 6,
  },
  selectedChip: {
    backgroundColor: COLORS.chipBg,
    borderRadius: 4,
    borderWidth: 2,
    padding: 8,
    flexDirection: "row",
    alignItems: "center",
  },
  selectedPosition: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: "bold",
    marginRight: 8,
    width: 16,
  },
  selectedName: {
    color: COLORS.textPrimary,
    fontSize: 12,
    fontWeight: "bold",
    flex: 1,
  },
  emptySlot: {
    backgroundColor: COLORS.chipBgDisabled,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: COLORS.chipBorderDisabled,
    borderStyle: "dashed",
    padding: 8,
    alignItems: "center",
  },
  emptySlotText: {
    color: COLORS.textDisabled,
    fontSize: 12,
  },
  rulesHint: {
    marginTop: 8,
    padding: 8,
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    borderRadius: 4,
  },
  rulesText: {
    color: COLORS.textSecondary,
    fontSize: 10,
    textAlign: "center",
    lineHeight: 14,
  },
  emptyText: {
    color: COLORS.textDisabled,
    fontSize: 12,
    textAlign: "center",
    marginTop: 20,
  },

  // Buttons
  buttonRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 16,
    marginTop: 12,
  },
  button: {
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 3,
    minWidth: 100,
    alignItems: "center",
  },
  okButton: {
    backgroundColor: COLORS.buttonOk,
    borderColor: COLORS.buttonOkBorder,
  },
  skipButton: {
    backgroundColor: COLORS.buttonSkip,
    borderColor: COLORS.buttonSkipBorder,
  },
  buttonText: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: "bold",
    letterSpacing: 1,
    textShadowColor: COLORS.textShadow,
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 1,
  },
});

export default ChipSelectOverlay;
