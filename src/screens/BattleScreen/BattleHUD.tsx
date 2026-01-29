/**
 * BattleHUD - MMBN-style battle interface overlay
 * 
 * Displays:
 * - HP bar (top-left, green fill with pixel border)
 * - Custom gauge (top-right, circular fill)
 * - Selected chips queue (bottom, up to 5 icons)
 */

import React, { useMemo } from "react";
import { View, Text, StyleSheet, Dimensions } from "react-native";
import type { ChipInstance } from "@/types/chip";

// ============================================================================
// Types
// ============================================================================

interface BattleHUDProps {
  /** Current HP */
  hp: number;
  /** Maximum HP */
  maxHp: number;
  /** Custom gauge percentage (0-100) */
  customGauge: number;
  /** Selected chips for current turn */
  selectedChips: ChipInstance[];
}

// ============================================================================
// Constants
// ============================================================================

const { width: SCREEN_WIDTH } = Dimensions.get("window");

// MMBN GBA color palette
const COLORS = {
  // HP Bar
  hpBarBg: "#1a1a2e",
  hpBarFill: "#22c55e",
  hpBarLow: "#ef4444",
  hpBarMid: "#eab308",
  hpBarBorder: "#ffffff",
  
  // Custom Gauge
  gaugeBg: "#1a1a2e",
  gaugeFill: "#3b82f6",
  gaugeReady: "#22c55e",
  gaugeBorder: "#ffffff",
  
  // Chip Display
  chipBg: "#2a2a4e",
  chipBorder: "#4a4a6e",
  chipText: "#ffffff",
  
  // Text
  textPrimary: "#ffffff",
  textShadow: "#000000",
  
  // Element colors
  elementFire: "#ff6b35",
  elementAqua: "#4fc3f7",
  elementElec: "#ffd54f",
  elementWood: "#81c784",
  elementNull: "#9e9e9e",
};

// ============================================================================
// HP Bar Component
// ============================================================================

interface HPBarProps {
  hp: number;
  maxHp: number;
}

const HPBar: React.FC<HPBarProps> = ({ hp, maxHp }) => {
  const percentage = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  
  // Color based on HP percentage
  const fillColor = useMemo(() => {
    if (percentage > 50) return COLORS.hpBarFill;
    if (percentage > 25) return COLORS.hpBarMid;
    return COLORS.hpBarLow;
  }, [percentage]);

  return (
    <View style={styles.hpContainer}>
      {/* HP Label */}
      <Text style={styles.hpLabel}>HP</Text>
      
      {/* HP Value */}
      <Text style={styles.hpValue}>{hp}</Text>
      
      {/* HP Bar */}
      <View style={styles.hpBarOuter}>
        <View style={styles.hpBarInner}>
          <View
            style={[
              styles.hpBarFill,
              {
                width: `${percentage}%`,
                backgroundColor: fillColor,
              },
            ]}
          />
        </View>
      </View>
    </View>
  );
};

// ============================================================================
// Custom Gauge Component
// ============================================================================

interface CustomGaugeProps {
  percentage: number;
}

const CustomGauge: React.FC<CustomGaugeProps> = ({ percentage }) => {
  const isReady = percentage >= 100;
  const fillColor = isReady ? COLORS.gaugeReady : COLORS.gaugeFill;
  
  // Calculate arc for circular gauge (simplified as horizontal bar for now)
  const fillWidth = Math.min(100, percentage);

  return (
    <View style={styles.gaugeContainer}>
      {/* CUSTOM Label */}
      <Text style={styles.gaugeLabel}>CUSTOM</Text>
      
      {/* Gauge Bar */}
      <View style={styles.gaugeBarOuter}>
        <View style={styles.gaugeBarInner}>
          <View
            style={[
              styles.gaugeBarFill,
              {
                width: `${fillWidth}%`,
                backgroundColor: fillColor,
              },
            ]}
          />
        </View>
      </View>
      
      {/* Ready indicator */}
      {isReady && (
        <View style={styles.readyIndicator}>
          <Text style={styles.readyText}>OK!</Text>
        </View>
      )}
    </View>
  );
};

// ============================================================================
// Chip Icon Component
// ============================================================================

interface ChipIconProps {
  chip: ChipInstance;
  index: number;
}

const ChipIcon: React.FC<ChipIconProps> = ({ chip, index }) => {
  // Element color mapping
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
    <View style={[styles.chipIcon, { borderColor: elementColor }]}>
      {/* Chip number */}
      <Text style={styles.chipNumber}>{index + 1}</Text>
      
      {/* Chip name (abbreviated) */}
      <Text style={styles.chipName} numberOfLines={1}>
        {chip.chip.name.slice(0, 4)}
      </Text>
      
      {/* Damage value */}
      {chip.chip.baseDamage > 0 && (
        <Text style={styles.chipDamage}>{chip.chip.baseDamage}</Text>
      )}
    </View>
  );
};

// ============================================================================
// Chip Queue Component
// ============================================================================

interface ChipQueueProps {
  chips: ChipInstance[];
}

const ChipQueue: React.FC<ChipQueueProps> = ({ chips }) => {
  if (chips.length === 0) {
    return null;
  }

  return (
    <View style={styles.chipQueueContainer}>
      {chips.map((chip, index) => (
        <ChipIcon key={`chip-${index}`} chip={chip} index={index} />
      ))}
    </View>
  );
};

// ============================================================================
// Main BattleHUD Component
// ============================================================================

export const BattleHUD: React.FC<BattleHUDProps> = ({
  hp,
  maxHp,
  customGauge,
  selectedChips,
}) => {
  return (
    <View style={styles.container} pointerEvents="none">
      {/* Top Row: HP and Custom Gauge */}
      <View style={styles.topRow}>
        <HPBar hp={hp} maxHp={maxHp} />
        <CustomGauge percentage={customGauge} />
      </View>

      {/* Bottom Row: Selected Chips */}
      <View style={styles.bottomRow}>
        <ChipQueue chips={selectedChips} />
      </View>
    </View>
  );
};

// ============================================================================
// Styles
// ============================================================================

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "space-between",
    padding: 12,
  },

  // Top Row
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },

  // HP Bar
  hpContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 2,
    borderColor: COLORS.hpBarBorder,
  },
  hpLabel: {
    color: COLORS.textPrimary,
    fontSize: 12,
    fontWeight: "bold",
    marginRight: 6,
    textShadowColor: COLORS.textShadow,
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 1,
  },
  hpValue: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: "bold",
    minWidth: 40,
    textAlign: "right",
    marginRight: 8,
    textShadowColor: COLORS.textShadow,
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 1,
  },
  hpBarOuter: {
    width: 80,
    height: 12,
    backgroundColor: COLORS.hpBarBg,
    borderRadius: 2,
    borderWidth: 1,
    borderColor: COLORS.hpBarBorder,
    overflow: "hidden",
  },
  hpBarInner: {
    flex: 1,
    padding: 1,
  },
  hpBarFill: {
    height: "100%",
    borderRadius: 1,
  },

  // Custom Gauge
  gaugeContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 2,
    borderColor: COLORS.gaugeBorder,
  },
  gaugeLabel: {
    color: COLORS.textPrimary,
    fontSize: 10,
    fontWeight: "bold",
    marginRight: 6,
    textShadowColor: COLORS.textShadow,
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 1,
  },
  gaugeBarOuter: {
    width: 60,
    height: 10,
    backgroundColor: COLORS.gaugeBg,
    borderRadius: 2,
    borderWidth: 1,
    borderColor: COLORS.gaugeBorder,
    overflow: "hidden",
  },
  gaugeBarInner: {
    flex: 1,
    padding: 1,
  },
  gaugeBarFill: {
    height: "100%",
    borderRadius: 1,
  },
  readyIndicator: {
    marginLeft: 6,
    backgroundColor: COLORS.gaugeReady,
    borderRadius: 2,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  readyText: {
    color: COLORS.textPrimary,
    fontSize: 10,
    fontWeight: "bold",
  },

  // Bottom Row
  bottomRow: {
    alignItems: "center",
  },

  // Chip Queue
  chipQueueContainer: {
    flexDirection: "row",
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    borderRadius: 4,
    padding: 4,
    borderWidth: 2,
    borderColor: COLORS.chipBorder,
  },

  // Chip Icon
  chipIcon: {
    width: 44,
    height: 44,
    backgroundColor: COLORS.chipBg,
    borderRadius: 4,
    borderWidth: 2,
    marginHorizontal: 2,
    alignItems: "center",
    justifyContent: "center",
    padding: 2,
  },
  chipNumber: {
    position: "absolute",
    top: 1,
    left: 3,
    color: COLORS.textPrimary,
    fontSize: 8,
    fontWeight: "bold",
    opacity: 0.7,
  },
  chipName: {
    color: COLORS.textPrimary,
    fontSize: 8,
    fontWeight: "bold",
    textAlign: "center",
    textShadowColor: COLORS.textShadow,
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 1,
  },
  chipDamage: {
    color: COLORS.textPrimary,
    fontSize: 10,
    fontWeight: "bold",
    marginTop: 2,
    textShadowColor: COLORS.textShadow,
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 1,
  },
});

export default BattleHUD;
