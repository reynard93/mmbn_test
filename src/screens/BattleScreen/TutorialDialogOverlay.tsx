import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  StyleSheet,
} from "react-native";
import type { Dialog } from "@/game/dialog/DialogSystem";

interface TutorialDialogOverlayProps {
  /** The dialog data to display (lines with speakers and text) */
  dialog: Dialog | null;
  /** Animated opacity value for fade in/out effects */
  opacity: Animated.Value;
  /** Callback when user taps to dismiss the dialog */
  onDismiss: () => void;
}

/**
 * TutorialDialogOverlay - Displays an animated dialog overlay for tutorials
 *
 * Renders a modal dialog with speaker names and dialog text lines.
 * The overlay uses an animated opacity for smooth transitions.
 * Returns null when no dialog is provided.
 */
export const TutorialDialogOverlay: React.FC<TutorialDialogOverlayProps> = ({
  dialog,
  opacity,
  onDismiss,
}) => {
  if (!dialog) {
    return null;
  }

  return (
    <Animated.View style={[styles.overlay, { opacity }]}>
      <TouchableOpacity
        style={styles.backdrop}
        activeOpacity={1}
        onPress={onDismiss}
      >
        <View style={styles.dialogBox}>
          {dialog.lines.map((line, index) => (
            <View key={index} style={styles.line}>
              {line.speaker && (
                <Text style={styles.speaker}>{line.speaker}</Text>
              )}
              <Text style={styles.text}>{line.text}</Text>
            </View>
          ))}
          <Text style={styles.hint}>Tap to continue</Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  dialogBox: {
    backgroundColor: "#1a1a3e",
    borderRadius: 12,
    borderWidth: 3,
    borderColor: "#4488ff",
    padding: 20,
    maxWidth: 340,
    width: "100%",
  },
  line: {
    marginBottom: 12,
  },
  speaker: {
    color: "#00ccff",
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 4,
  },
  text: {
    color: "#ffffff",
    fontSize: 16,
    lineHeight: 22,
  },
  hint: {
    color: "#888888",
    fontSize: 12,
    textAlign: "center",
    marginTop: 16,
    fontStyle: "italic",
  },
});

export default TutorialDialogOverlay;
