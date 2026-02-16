import React from "react";
import { View, Text, StyleSheet } from "react-native";

interface TutorialPromptProps {
  /** Whether the prompt is visible */
  visible: boolean;
  /** The tutorial text to display */
  text: string | null;
}

/**
 * TutorialPrompt - Displays a tutorial instruction banner at the top of the screen
 *
 * Shows a blue banner with white text containing tutorial instructions.
 * Returns null when not visible or when text is null.
 */
export const TutorialPrompt: React.FC<TutorialPromptProps> = ({
  visible,
  text,
}) => {
  if (!visible || !text) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.text}>{text}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 50,
    left: 20,
    right: 20,
    backgroundColor: "rgba(0, 100, 200, 0.9)",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: "#00ccff",
  },
  text: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
  },
});

export default TutorialPrompt;
