/**
 * Touch Controls - Full screen overlay with D-pad and action buttons
 * Positioned like GBA controls: D-pad lower-left, buttons lower-right
 */

import React, { useCallback, useMemo } from "react";
import { View, StyleSheet, useWindowDimensions } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { VirtualDPad } from "./VirtualDPad";
import { ActionButtons } from "./ActionButtons";
import { Direction, Button, inputManager } from "./InputManager";

interface TouchControlsProps {
  enabled?: boolean;
  opacity?: number;
}

export const TouchControls: React.FC<TouchControlsProps> = ({
  enabled = true,
  opacity = 0.7,
}) => {
  const { height } = useWindowDimensions();

  const handleDirectionChange = useCallback((direction: Direction) => {
    inputManager.setDirection(direction);
  }, []);

  const handleButtonPress = useCallback((button: Button) => {
    inputManager.pressButton(button);
  }, []);

  const handleButtonRelease = useCallback((button: Button) => {
    inputManager.releaseButton(button);
  }, []);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: {
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          pointerEvents: enabled ? "box-none" : "none",
        },
        controlsLayer: {
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: height * 0.35,
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "flex-end",
          paddingHorizontal: 20,
          paddingBottom: 30,
          opacity: enabled ? opacity : 0,
        },
        dpadContainer: {
          // D-pad on lower left
        },
        buttonsContainer: {
          // Buttons on lower right
        },
      }),
    [enabled, opacity, height]
  );

  if (!enabled) {
    return null;
  }

  return (
    <GestureHandlerRootView style={styles.container}>
      <View style={styles.controlsLayer} pointerEvents="box-none">
        <View style={styles.dpadContainer}>
          <VirtualDPad
            onDirectionChange={handleDirectionChange}
            size={140}
          />
        </View>
        <View style={styles.buttonsContainer}>
          <ActionButtons
            onPress={handleButtonPress}
            onRelease={handleButtonRelease}
          />
        </View>
      </View>
    </GestureHandlerRootView>
  );
};
