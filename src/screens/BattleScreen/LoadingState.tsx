import React from "react";
import { View, StyleSheet } from "react-native";

/**
 * LoadingState - Displays a loading placeholder for the battle screen
 *
 * Renders a centered container used while the battle context is being initialized.
 * This is shown before the battle is ready to render.
 */
export const LoadingState: React.FC = () => {
  return (
    <View style={styles.container}>
      <View style={styles.loadingContainer}>
        {/* Loading state - could add a loading indicator */}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0a0a14",
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});

export default LoadingState;
