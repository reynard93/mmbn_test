/**
 * DialogBox - MMBN-style dialog UI component
 *
 * Features:
 * - Dark blue background with border
 * - Speaker name in top-left
 * - Portrait on left side (optional)
 * - Text with typewriter effect
 * - "Continue" indicator (blinking arrow)
 * - Choice buttons when applicable
 */

import React, { useEffect, useCallback, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
} from "react-native";
import {
  useDialogStore,
  useDialogActive,
  useDisplayedText,
  useIsTyping,
  useCurrentSpeaker,
  useCurrentPortrait,
  useCurrentChoices,
} from "@/store/dialogStore";

// ============================================================================
// Constants
// ============================================================================

const { width: SCREEN_WIDTH } = Dimensions.get("window");

// MMBN GBA color palette - dark blue dialog style
const COLORS = {
  // Dialog box
  dialogBg: "#0a1628",
  dialogBorder: "#3a6ea5",
  dialogBorderInner: "#1a3a5e",

  // Speaker
  speakerBg: "#1a3a5e",
  speakerBorder: "#3a6ea5",
  speakerText: "#7ab8ff",

  // Portrait
  portraitBg: "#1a2a3e",
  portraitBorder: "#3a5a8e",

  // Text
  textPrimary: "#ffffff",
  textSecondary: "#aaccff",
  textShadow: "#000000",

  // Choice buttons
  choiceBg: "#1a3a5e",
  choiceBgHover: "#2a4a7e",
  choiceBorder: "#3a6ea5",
  choiceText: "#ffffff",

  // Continue indicator
  indicatorColor: "#7ab8ff",
};

// ============================================================================
// Portrait Component
// ============================================================================

interface PortraitProps {
  portraitKey: string | null;
}

const Portrait: React.FC<PortraitProps> = ({ portraitKey }) => {
  // Placeholder portrait - in a real implementation, this would load from assets
  const initials = portraitKey
    ? portraitKey.slice(0, 2).toUpperCase()
    : "??";

  return (
    <View style={styles.portraitContainer}>
      <View style={styles.portrait}>
        <Text style={styles.portraitText}>{initials}</Text>
      </View>
    </View>
  );
};

// ============================================================================
// Continue Indicator Component
// ============================================================================

const ContinueIndicator: React.FC = () => {
  const fadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Blinking animation
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 0.3,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();

    return () => animation.stop();
  }, [fadeAnim]);

  return (
    <Animated.View style={[styles.continueIndicator, { opacity: fadeAnim }]}>
      <Text style={styles.continueArrow}>▼</Text>
    </Animated.View>
  );
};

// ============================================================================
// Choice Button Component
// ============================================================================

interface ChoiceButtonProps {
  text: string;
  index: number;
  onPress: () => void;
}

const ChoiceButton: React.FC<ChoiceButtonProps> = ({ text, index, onPress }) => {
  return (
    <TouchableOpacity
      style={styles.choiceButton}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text style={styles.choiceIndex}>{index + 1}.</Text>
      <Text style={styles.choiceText}>{text}</Text>
    </TouchableOpacity>
  );
};

// ============================================================================
// Main DialogBox Component
// ============================================================================

export const DialogBox: React.FC = () => {
  const isActive = useDialogActive();
  const displayedText = useDisplayedText();
  const isTyping = useIsTyping();
  const speaker = useCurrentSpeaker();
  const portrait = useCurrentPortrait();
  const choices = useCurrentChoices();

  const advanceDialog = useDialogStore((state) => state.advanceDialog);
  const selectChoice = useDialogStore((state) => state.selectChoice);

  // Handle tap to advance
  const handleTap = useCallback(() => {
    advanceDialog();
  }, [advanceDialog]);

  // Handle choice selection
  const handleChoiceSelect = useCallback(
    (index: number) => {
      selectChoice(index);
    },
    [selectChoice]
  );

  // Don't render if not active
  if (!isActive) {
    return null;
  }

  const showPortrait = !!portrait;
  const showChoices = !isTyping && !!choices && choices.length > 0;
  const showContinue = !isTyping && !showChoices;

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.dialogBox}
        onPress={handleTap}
        activeOpacity={1}
        disabled={showChoices}
      >
        {/* Speaker name badge */}
        {speaker && (
          <View style={styles.speakerBadge}>
            <Text style={styles.speakerText}>{speaker}</Text>
          </View>
        )}

        {/* Content area */}
        <View style={styles.contentArea}>
          {/* Portrait */}
          {showPortrait && <Portrait portraitKey={portrait} />}

          {/* Text area */}
          <View style={[styles.textArea, !showPortrait && styles.textAreaFull]}>
            <Text style={styles.dialogText}>{displayedText}</Text>

            {/* Continue indicator */}
            {showContinue && <ContinueIndicator />}
          </View>
        </View>

        {/* Choices */}
        {showChoices && (
          <View style={styles.choicesContainer}>
            {choices.map((choice, index) => (
              <ChoiceButton
                key={index}
                text={choice.text}
                index={index}
                onPress={() => handleChoiceSelect(index)}
              />
            ))}
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
};

// ============================================================================
// Styles
// ============================================================================

const DIALOG_MARGIN = 16;
const DIALOG_PADDING = 12;
const PORTRAIT_SIZE = 64;

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: DIALOG_MARGIN,
  },

  dialogBox: {
    backgroundColor: COLORS.dialogBg,
    borderWidth: 3,
    borderColor: COLORS.dialogBorder,
    borderRadius: 8,
    padding: DIALOG_PADDING,
    minHeight: 100,
    // Inner glow effect
    shadowColor: COLORS.dialogBorder,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
    elevation: 8,
  },

  // Speaker badge
  speakerBadge: {
    position: "absolute",
    top: -12,
    left: 16,
    backgroundColor: COLORS.speakerBg,
    borderWidth: 2,
    borderColor: COLORS.speakerBorder,
    borderRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 4,
    zIndex: 1,
  },
  speakerText: {
    color: COLORS.speakerText,
    fontSize: 14,
    fontWeight: "bold",
    textShadowColor: COLORS.textShadow,
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 1,
  },

  // Content area
  contentArea: {
    flexDirection: "row",
    marginTop: 8,
  },

  // Portrait
  portraitContainer: {
    marginRight: 12,
  },
  portrait: {
    width: PORTRAIT_SIZE,
    height: PORTRAIT_SIZE,
    backgroundColor: COLORS.portraitBg,
    borderWidth: 2,
    borderColor: COLORS.portraitBorder,
    borderRadius: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  portraitText: {
    color: COLORS.textSecondary,
    fontSize: 20,
    fontWeight: "bold",
  },

  // Text area
  textArea: {
    flex: 1,
    minHeight: PORTRAIT_SIZE,
    justifyContent: "flex-start",
  },
  textAreaFull: {
    paddingTop: 4,
  },
  dialogText: {
    color: COLORS.textPrimary,
    fontSize: 16,
    lineHeight: 24,
    fontFamily: "monospace",
    textShadowColor: COLORS.textShadow,
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 1,
  },

  // Continue indicator
  continueIndicator: {
    position: "absolute",
    bottom: 0,
    right: 0,
  },
  continueArrow: {
    color: COLORS.indicatorColor,
    fontSize: 14,
    fontWeight: "bold",
  },

  // Choices
  choicesContainer: {
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.dialogBorderInner,
    paddingTop: 12,
  },
  choiceButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.choiceBg,
    borderWidth: 2,
    borderColor: COLORS.choiceBorder,
    borderRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 8,
  },
  choiceIndex: {
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: "bold",
    marginRight: 8,
    width: 20,
  },
  choiceText: {
    color: COLORS.choiceText,
    fontSize: 14,
    fontWeight: "500",
    flex: 1,
  },
});

export default DialogBox;
