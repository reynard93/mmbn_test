import React from "react";
import { View, Text, StyleSheet } from "react-native";

interface BossPhaseDialogProps {
  /** Phase dialog text to display */
  text: string | null;
}

/**
 * BossPhaseDialog - Displays phase transition dialog during boss battles
 * 
 * Shows dramatic text overlay when boss enters a new phase.
 * Returns null when text is falsy (no dialog to show).
 */
export const BossPhaseDialog: React.FC<BossPhaseDialogProps> = ({ text }) => {
  if (!text) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.box}>
        <Text style={styles.text}>{text}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: "40%",
    left: 20,
    right: 20,
    alignItems: "center",
    zIndex: 500,
  },
  box: {
    backgroundColor: "rgba(0, 0, 0, 0.9)",
    borderWidth: 3,
    borderColor: "#ff4444",
    borderRadius: 8,
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  text: {
    color: "#ffffff",
    fontSize: 20,
    fontWeight: "bold",
    textAlign: "center",
    textShadowColor: "#ff0000",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 4,
  },
});

export default BossPhaseDialog;
