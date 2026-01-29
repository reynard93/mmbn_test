/**
 * TitleScreen.web.tsx - Web fallback for TitleScreen
 * Uses standard React Native Views instead of Skia for browser compatibility
 */

import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Pressable,
  StatusBar,
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  Easing,
} from "react-native-reanimated";
import { COLORS } from "@/game/sprites/PlaceholderSprites";

// ============================================================================
// Types
// ============================================================================

type Screen = "Title" | "Battle" | "FolderEdit";

interface TitleScreenProps {
  navigate: (screen: Screen) => void;
}

interface MenuButtonProps {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  selected?: boolean;
}

// ============================================================================
// Constants
// ============================================================================

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

// Grid animation settings
const GRID_COLS = 12;
const GRID_ROWS = 8;
const TILE_SIZE = Math.ceil(SCREEN_WIDTH / GRID_COLS);

// ============================================================================
// Animated Background Component (Web Version - Uses Views)
// ============================================================================

const AnimatedBackground: React.FC = () => {
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setOffset((prev) => (prev + 1) % TILE_SIZE);
    }, 50);
    return () => clearInterval(interval);
  }, []);

  return (
    <View style={[StyleSheet.absoluteFill, styles.backgroundContainer]}>
      {/* Vertical lines */}
      {Array.from({ length: GRID_COLS + 2 }).map((_, i) => (
        <View
          key={`v-${i}`}
          style={[
            styles.gridLineVertical,
            {
              left: i * TILE_SIZE - offset,
            },
          ]}
        />
      ))}
      {/* Horizontal lines */}
      {Array.from({ length: GRID_ROWS + 2 }).map((_, i) => (
        <View
          key={`h-${i}`}
          style={[
            styles.gridLineHorizontal,
            {
              top: i * TILE_SIZE - offset * 0.5,
            },
          ]}
        />
      ))}
      
      {/* Gradient overlay at bottom */}
      <View style={styles.gradientOverlay} />
      
      {/* Accent glow */}
      <View style={styles.accentGlow} />
    </View>
  );
};

// ============================================================================
// Menu Button Component
// ============================================================================

const MenuButton: React.FC<MenuButtonProps> = ({
  title,
  onPress,
  disabled = false,
  selected = false,
}) => {
  const [pressed, setPressed] = useState(false);

  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      style={[
        styles.menuButton,
        disabled && styles.menuButtonDisabled,
        pressed && styles.menuButtonPressed,
        selected && styles.menuButtonSelected,
      ]}
    >
      {/* Button border effect */}
      <View style={styles.menuButtonBorder}>
        {/* Inner gradient simulation */}
        <View style={styles.menuButtonInner}>
          {/* Selection indicator */}
          {selected && <View style={styles.menuButtonIndicator} />}

          <Text
            style={[
              styles.menuButtonText,
              disabled && styles.menuButtonTextDisabled,
            ]}
          >
            {title}
          </Text>
        </View>
      </View>
    </Pressable>
  );
};

// ============================================================================
// Blinking Text Component
// ============================================================================

const BlinkingText: React.FC<{ text: string }> = ({ text }) => {
  const opacity = useSharedValue(1);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(0.2, { duration: 500, easing: Easing.ease }),
        withTiming(1, { duration: 500, easing: Easing.ease })
      ),
      -1,
      false
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.Text style={[styles.pressStart, animatedStyle]}>
      {text}
    </Animated.Text>
  );
};

// ============================================================================
// Title Logo Component
// ============================================================================

const TitleLogo: React.FC = () => {
  const scale = useSharedValue(1);

  useEffect(() => {
    scale.value = withRepeat(
      withSequence(
        withTiming(1.02, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 2000, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={[styles.logoContainer, animatedStyle]}>
      {/* Main title */}
      <Text style={styles.titleMain}>MEGA MAN</Text>

      {/* Subtitle with accent */}
      <View style={styles.subtitleContainer}>
        <View style={styles.subtitleLine} />
        <Text style={styles.titleSub}>BATTLE NETWORK</Text>
        <View style={styles.subtitleLine} />
      </View>

      {/* Version/Clone indicator */}
      <Text style={styles.versionText}>CLONE EDITION</Text>
    </Animated.View>
  );
};

// ============================================================================
// Main Title Screen Component
// ============================================================================

export const TitleScreen: React.FC<TitleScreenProps> = ({ navigate }) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [showMenu, setShowMenu] = useState(false);

  // Show menu after a brief delay
  useEffect(() => {
    const timer = setTimeout(() => setShowMenu(true), 500);
    return () => clearTimeout(timer);
  }, []);

  const menuItems = [
    { title: "NEW GAME", action: () => navigate("Battle"), disabled: false },
    { title: "CONTINUE", action: () => {}, disabled: true },
    { title: "OPTIONS", action: () => {}, disabled: true },
  ];

  const handlePress = useCallback(() => {
    if (!showMenu) {
      setShowMenu(true);
    }
  }, [showMenu]);

  return (
    <View style={styles.container}>
      <StatusBar hidden />

      {/* Animated Background */}
      <AnimatedBackground />

      {/* Content */}
      <View style={styles.content}>
        {/* Title Logo */}
        <TitleLogo />

        {/* Menu */}
        {showMenu ? (
          <View style={styles.menuContainer}>
            {menuItems.map((item, index) => (
              <MenuButton
                key={item.title}
                title={item.title}
                onPress={item.action}
                disabled={item.disabled}
                selected={selectedIndex === index}
              />
            ))}
          </View>
        ) : (
          <Pressable onPress={handlePress} style={styles.pressStartContainer}>
            <BlinkingText text="PRESS START" />
          </Pressable>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>2024 CLONE PROJECT</Text>
          <Text style={styles.footerTextSmall}>
            NOT AFFILIATED WITH CAPCOM
          </Text>
        </View>
      </View>
    </View>
  );
};

// ============================================================================
// Styles
// ============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0a0a1a",
  },
  backgroundContainer: {
    backgroundColor: "#0a0a1a",
    overflow: "hidden",
  },
  gridLineVertical: {
    position: "absolute",
    width: 2,
    height: SCREEN_HEIGHT,
    backgroundColor: COLORS.gridBlue,
    opacity: 0.15,
  },
  gridLineHorizontal: {
    position: "absolute",
    width: SCREEN_WIDTH,
    height: 2,
    backgroundColor: COLORS.gridBlue,
    opacity: 0.15,
  },
  gradientOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: SCREEN_HEIGHT * 0.3,
    backgroundColor: "#0a0a1a",
    opacity: 0.8,
  },
  accentGlow: {
    position: "absolute",
    left: SCREEN_WIDTH * 0.3,
    top: SCREEN_HEIGHT * 0.1,
    width: SCREEN_WIDTH * 0.4,
    height: SCREEN_HEIGHT * 0.3,
    backgroundColor: COLORS.megamanBlue,
    opacity: 0.05,
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 60,
  },

  // Logo styles
  logoContainer: {
    alignItems: "center",
    marginTop: 40,
  },
  titleMain: {
    fontSize: 48,
    fontWeight: "900",
    color: COLORS.megamanBlue,
    textShadowColor: COLORS.megamanDarkBlue,
    textShadowOffset: { width: 3, height: 3 },
    textShadowRadius: 0,
    letterSpacing: 4,
  },
  subtitleContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },
  subtitleLine: {
    width: 40,
    height: 2,
    backgroundColor: COLORS.megamanYellow,
    marginHorizontal: 12,
  },
  titleSub: {
    fontSize: 24,
    fontWeight: "700",
    color: COLORS.megamanYellow,
    letterSpacing: 6,
  },
  versionText: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.uiTextDim,
    marginTop: 16,
    letterSpacing: 4,
  },

  // Menu styles
  menuContainer: {
    alignItems: "center",
    gap: 16,
  },
  menuButton: {
    width: 220,
    height: 50,
  },
  menuButtonDisabled: {
    opacity: 0.5,
  },
  menuButtonPressed: {
    transform: [{ scale: 0.98 }],
  },
  menuButtonSelected: {},
  menuButtonBorder: {
    flex: 1,
    borderWidth: 2,
    borderColor: COLORS.megamanBlue,
    borderRadius: 4,
    overflow: "hidden",
  },
  menuButtonInner: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0, 96, 192, 0.3)",
    paddingHorizontal: 16,
  },
  menuButtonIndicator: {
    position: "absolute",
    left: 12,
    width: 8,
    height: 8,
    backgroundColor: COLORS.megamanYellow,
    transform: [{ rotate: "45deg" }],
  },
  menuButtonText: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.uiText,
    letterSpacing: 2,
  },
  menuButtonTextDisabled: {
    color: COLORS.uiTextDim,
  },

  // Press Start styles
  pressStartContainer: {
    padding: 20,
  },
  pressStart: {
    fontSize: 20,
    fontWeight: "700",
    color: COLORS.megamanYellow,
    letterSpacing: 4,
  },

  // Footer styles
  footer: {
    alignItems: "center",
  },
  footerText: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.uiTextDim,
    letterSpacing: 2,
  },
  footerTextSmall: {
    fontSize: 10,
    fontWeight: "400",
    color: COLORS.uiTextDim,
    marginTop: 4,
    opacity: 0.6,
  },
});

export default TitleScreen;
