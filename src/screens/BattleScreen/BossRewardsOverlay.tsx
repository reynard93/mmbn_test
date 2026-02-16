import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import type { BossRewardResult } from "@/game/battle/BossBattleConfig";

interface BossRewardsOverlayProps {
  /** Whether the overlay is visible */
  visible: boolean;
  /** Boss reward data to display */
  rewards: BossRewardResult | null;
  /** Callback when continue button is pressed */
  onContinue: () => void;
}

/**
 * BossRewardsOverlay - Displays victory rewards after defeating a boss
 * 
 * Shows zenny and chip rewards with a continue button.
 * Returns null when not visible or no rewards data.
 */
export const BossRewardsOverlay: React.FC<BossRewardsOverlayProps> = ({
  visible,
  rewards,
  onContinue,
}) => {
  if (!visible || !rewards) {
    return null;
  }

  return (
    <View style={styles.overlay}>
      <View style={styles.box}>
        <Text style={styles.title}>Victory!</Text>
        <Text style={styles.text}>Zenny: {rewards.zenny}</Text>
        {rewards.chip && (
          <Text style={styles.text}>Got chip: {rewards.chip.name}!</Text>
        )}
        <TouchableOpacity style={styles.button} onPress={onContinue}>
          <Text style={styles.buttonText}>Continue</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.8)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },
  box: {
    backgroundColor: "#1a1a3e",
    borderRadius: 12,
    borderWidth: 3,
    borderColor: "#ffd700",
    padding: 24,
    minWidth: 280,
    alignItems: "center",
  },
  title: {
    color: "#ffd700",
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 16,
  },
  text: {
    color: "#ffffff",
    fontSize: 18,
    marginBottom: 8,
  },
  button: {
    backgroundColor: "#4488ff",
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 8,
    marginTop: 16,
  },
  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "bold",
  },
});

export default BossRewardsOverlay;
