/**
 * AppNavigator - Simple state-based navigation without external libraries
 *
 * Manages screen transitions for the MMBN clone.
 * Uses React state instead of react-navigation for simplicity.
 */

import React, { useState, useCallback } from "react";
import { View, StyleSheet } from "react-native";
import { TitleScreen } from "@/screens/TitleScreen";
import { BattleScreen } from "@/screens/BattleScreen";
import { FolderEditScreen } from "@/screens/FolderEditScreen";
import { OverworldScreen } from "@/screens/OverworldScreen";
import { NaviCustScreen } from "@/screens/NaviCustScreen";
import { ChipTraderScreen } from "@/screens/ChipTraderScreen";

// ============================================================================
// Types
// ============================================================================

export type Screen = "Title" | "Battle" | "FolderEdit" | "Overworld" | "NaviCust" | "ChipTrader";

export interface NavigationProps {
  navigate: (screen: Screen) => void;
  goBack: () => void;
}

// ============================================================================
// Main Navigator Component
// ============================================================================

export const AppNavigator: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<Screen>("Title");
  const [screenHistory, setScreenHistory] = useState<Screen[]>([]);

  /**
   * Navigate to a new screen
   */
  const navigate = useCallback((screen: Screen) => {
    setScreenHistory((prev) => [...prev, currentScreen]);
    setCurrentScreen(screen);
  }, [currentScreen]);

  /**
   * Go back to the previous screen
   */
  const goBack = useCallback(() => {
    if (screenHistory.length > 0) {
      const newHistory = [...screenHistory];
      const previousScreen = newHistory.pop();
      setScreenHistory(newHistory);
      if (previousScreen) {
        setCurrentScreen(previousScreen);
      }
    }
  }, [screenHistory]);

  /**
   * Handle battle end - return to title
   */
  const handleBattleEnd = useCallback((victory: boolean) => {
    // For now, just go back to title
    // Later: show results screen, save progress, etc.
    setCurrentScreen("Title");
    setScreenHistory([]);
  }, []);

  /**
   * Render the current screen
   */
  const renderScreen = () => {
    switch (currentScreen) {
      case "Title":
        return <TitleScreen navigate={navigate} />;

      case "Battle":
        return (
          <BattleScreen
            onBattleEnd={handleBattleEnd}
          />
        );

      case "FolderEdit":
        return <FolderEditScreen navigate={navigate} />;

      case "Overworld":
        return <OverworldScreen navigate={navigate} />;

      case "NaviCust":
        return <NaviCustScreen navigate={navigate} />;

      case "ChipTrader":
        return <ChipTraderScreen navigate={navigate} traderId="trader_basic" />;

      default:
        return <TitleScreen navigate={navigate} />;
    }
  };

  return <View style={styles.container}>{renderScreen()}</View>;
};

// ============================================================================
// Styles
// ============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0a0a14",
  },
  placeholder: {
    flex: 1,
    backgroundColor: "#0a0a14",
    alignItems: "center",
    justifyContent: "center",
  },
});

export default AppNavigator;
