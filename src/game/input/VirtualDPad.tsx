/**
 * Virtual D-Pad - Classic 4-direction touch control
 * Styled like GBA D-pad for MMBN controls
 */

import React, { useCallback, useMemo } from "react";
import { View, StyleSheet, ViewStyle } from "react-native";
import {
  Gesture,
  GestureDetector,
  GestureUpdateEvent,
  PanGestureHandlerEventPayload,
} from "react-native-gesture-handler";
import { Direction } from "./InputManager";

interface VirtualDPadProps {
  onDirectionChange: (direction: Direction) => void;
  size?: number;
  style?: ViewStyle;
}

// Threshold for direction detection (as percentage of size)
const DEAD_ZONE = 0.15;
const DIRECTION_THRESHOLD = 0.25;

export const VirtualDPad: React.FC<VirtualDPadProps> = ({
  onDirectionChange,
  size = 150,
  style,
}) => {
  const halfSize = size / 2;

  const calculateDirection = useCallback(
    (x: number, y: number): Direction => {
      // Normalize to center (-1 to 1)
      const normalizedX = (x - halfSize) / halfSize;
      const normalizedY = (y - halfSize) / halfSize;

      // Check dead zone
      const distance = Math.sqrt(normalizedX ** 2 + normalizedY ** 2);
      if (distance < DEAD_ZONE) {
        return null;
      }

      // Determine primary direction
      const absX = Math.abs(normalizedX);
      const absY = Math.abs(normalizedY);

      if (absX > DIRECTION_THRESHOLD || absY > DIRECTION_THRESHOLD) {
        if (absX > absY) {
          return normalizedX > 0 ? "right" : "left";
        } else {
          return normalizedY > 0 ? "down" : "up";
        }
      }

      return null;
    },
    [halfSize]
  );

  const panGesture = useMemo(
    () =>
      Gesture.Pan()
        .onBegin(
          (event: GestureUpdateEvent<PanGestureHandlerEventPayload>) => {
            const direction = calculateDirection(event.x, event.y);
            onDirectionChange(direction);
          }
        )
        .onUpdate(
          (event: GestureUpdateEvent<PanGestureHandlerEventPayload>) => {
            const direction = calculateDirection(event.x, event.y);
            onDirectionChange(direction);
          }
        )
        .onEnd(() => {
          onDirectionChange(null);
        })
        .onFinalize(() => {
          onDirectionChange(null);
        }),
    [calculateDirection, onDirectionChange]
  );

  const buttonSize = size * 0.35;
  const centerSize = size * 0.3;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: {
          width: size,
          height: size,
          justifyContent: "center",
          alignItems: "center",
        },
        dpadBase: {
          width: size,
          height: size,
          position: "relative",
        },
        // Up button
        up: {
          position: "absolute",
          top: 0,
          left: (size - buttonSize) / 2,
          width: buttonSize,
          height: buttonSize,
          backgroundColor: "#2a2a2a",
          borderTopLeftRadius: 8,
          borderTopRightRadius: 8,
          borderWidth: 2,
          borderColor: "#444",
        },
        // Down button
        down: {
          position: "absolute",
          bottom: 0,
          left: (size - buttonSize) / 2,
          width: buttonSize,
          height: buttonSize,
          backgroundColor: "#2a2a2a",
          borderBottomLeftRadius: 8,
          borderBottomRightRadius: 8,
          borderWidth: 2,
          borderColor: "#444",
        },
        // Left button
        left: {
          position: "absolute",
          left: 0,
          top: (size - buttonSize) / 2,
          width: buttonSize,
          height: buttonSize,
          backgroundColor: "#2a2a2a",
          borderTopLeftRadius: 8,
          borderBottomLeftRadius: 8,
          borderWidth: 2,
          borderColor: "#444",
        },
        // Right button
        right: {
          position: "absolute",
          right: 0,
          top: (size - buttonSize) / 2,
          width: buttonSize,
          height: buttonSize,
          backgroundColor: "#2a2a2a",
          borderTopRightRadius: 8,
          borderBottomRightRadius: 8,
          borderWidth: 2,
          borderColor: "#444",
        },
        // Center piece
        center: {
          position: "absolute",
          top: (size - centerSize) / 2,
          left: (size - centerSize) / 2,
          width: centerSize,
          height: centerSize,
          backgroundColor: "#1a1a1a",
          borderRadius: 4,
          borderWidth: 2,
          borderColor: "#333",
        },
      }),
    [size, buttonSize, centerSize]
  );

  return (
    <GestureDetector gesture={panGesture}>
      <View style={[styles.container, style]}>
        <View style={styles.dpadBase}>
          <View style={styles.up} />
          <View style={styles.down} />
          <View style={styles.left} />
          <View style={styles.right} />
          <View style={styles.center} />
        </View>
      </View>
    </GestureDetector>
  );
};
