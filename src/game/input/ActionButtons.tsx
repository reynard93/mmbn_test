/**
 * Action Buttons - A, B, L, R buttons styled like GBA controls
 * A: Primary action (Buster shot / Charge shot)
 * B: Secondary action (Use chip)
 * L: Open chip select menu
 * R: Lock on enemy
 */

import React, { useCallback, useMemo } from "react";
import { View, Text, StyleSheet, Pressable, ViewStyle } from "react-native";
import { Button } from "./InputManager";

interface ActionButtonsProps {
  onPress: (button: Button) => void;
  onRelease: (button: Button) => void;
  style?: ViewStyle;
}

interface SingleButtonProps {
  label: string;
  button: Button;
  onPress: (button: Button) => void;
  onRelease: (button: Button) => void;
  size: number;
  color: string;
  textColor?: string;
}

const SingleButton: React.FC<SingleButtonProps> = ({
  label,
  button,
  onPress,
  onRelease,
  size,
  color,
  textColor = "#fff",
}) => {
  const handlePressIn = useCallback(() => {
    onPress(button);
  }, [button, onPress]);

  const handlePressOut = useCallback(() => {
    onRelease(button);
  }, [button, onRelease]);

  const buttonStyles = useMemo(
    () =>
      StyleSheet.create({
        button: {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
          justifyContent: "center",
          alignItems: "center",
          borderWidth: 3,
          borderColor: "#444",
          // Shadow for depth
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.4,
          shadowRadius: 3,
          elevation: 5,
        },
        buttonPressed: {
          backgroundColor: color,
          opacity: 0.7,
          transform: [{ scale: 0.95 }],
        },
        label: {
          fontSize: size * 0.4,
          fontWeight: "bold",
          color: textColor,
        },
      }),
    [size, color, textColor]
  );

  return (
    <Pressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={({ pressed }) => [
        buttonStyles.button,
        pressed && buttonStyles.buttonPressed,
      ]}
    >
      <Text style={buttonStyles.label}>{label}</Text>
    </Pressable>
  );
};

export const ActionButtons: React.FC<ActionButtonsProps> = ({
  onPress,
  onRelease,
  style,
}) => {
  // Button sizes
  const mainButtonSize = 60;
  const shoulderButtonWidth = 70;
  const shoulderButtonHeight = 35;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: {
          alignItems: "center",
        },
        // Shoulder buttons (L, R) at top
        shoulderRow: {
          flexDirection: "row",
          justifyContent: "space-between",
          width: 160,
          marginBottom: 10,
        },
        shoulderButton: {
          width: shoulderButtonWidth,
          height: shoulderButtonHeight,
          borderRadius: 8,
          backgroundColor: "#3a3a3a",
          justifyContent: "center",
          alignItems: "center",
          borderWidth: 2,
          borderColor: "#555",
        },
        shoulderButtonPressed: {
          opacity: 0.7,
          transform: [{ scale: 0.95 }],
        },
        shoulderLabel: {
          fontSize: 14,
          fontWeight: "bold",
          color: "#fff",
        },
        // Main buttons (A, B) in diamond pattern
        mainButtonsContainer: {
          width: 140,
          height: 100,
          position: "relative",
        },
        // A button - right side (primary)
        aButton: {
          position: "absolute",
          right: 0,
          top: 20,
        },
        // B button - left side (secondary)
        bButton: {
          position: "absolute",
          left: 0,
          top: 20,
        },
      }),
    [shoulderButtonWidth, shoulderButtonHeight]
  );

  const handleShoulderPressIn = useCallback(
    (button: Button) => () => {
      onPress(button);
    },
    [onPress]
  );

  const handleShoulderPressOut = useCallback(
    (button: Button) => () => {
      onRelease(button);
    },
    [onRelease]
  );

  return (
    <View style={[styles.container, style]}>
      {/* Shoulder buttons */}
      <View style={styles.shoulderRow}>
        <Pressable
          onPressIn={handleShoulderPressIn("L")}
          onPressOut={handleShoulderPressOut("L")}
          style={({ pressed }) => [
            styles.shoulderButton,
            pressed && styles.shoulderButtonPressed,
          ]}
        >
          <Text style={styles.shoulderLabel}>L</Text>
        </Pressable>
        <Pressable
          onPressIn={handleShoulderPressIn("R")}
          onPressOut={handleShoulderPressOut("R")}
          style={({ pressed }) => [
            styles.shoulderButton,
            pressed && styles.shoulderButtonPressed,
          ]}
        >
          <Text style={styles.shoulderLabel}>R</Text>
        </Pressable>
      </View>

      {/* Main action buttons */}
      <View style={styles.mainButtonsContainer}>
        {/* A Button - Red (Primary action: Buster) */}
        <View style={styles.aButton}>
          <SingleButton
            label="A"
            button="A"
            onPress={onPress}
            onRelease={onRelease}
            size={mainButtonSize}
            color="#c62828"
          />
        </View>

        {/* B Button - Blue (Secondary action: Chip) */}
        <View style={styles.bButton}>
          <SingleButton
            label="B"
            button="B"
            onPress={onPress}
            onRelease={onRelease}
            size={mainButtonSize}
            color="#1565c0"
          />
        </View>
      </View>
    </View>
  );
};
