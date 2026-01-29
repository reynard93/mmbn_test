/**
 * ChipTraderScreen - Trade chips for random new chips
 * 
 * Allows players to exchange chips for mystery chips from various traders.
 * Based on MMBN Chip Trader mechanics.
 */

import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, StatusBar } from 'react-native';
import { 
  getTrader, 
  canTrade, 
  executeTrade, 
  getRecommendedTrades,
  getTraderTierDescription,
  type ChipTraderConfig,
  type TradeResult,
} from '@/data/chipTrader';
import { STANDARD_CHIPS } from '@/data/chips';
import type { Chip } from '@/types/chip';

// ============================================================================
// Types
// ============================================================================

type Screen = 'Title' | 'Battle' | 'FolderEdit' | 'Overworld' | 'NaviCust' | 'ChipTrader';

interface ChipTraderScreenProps {
  navigate: (screen: Screen) => void;
  traderId?: string;
}

// ============================================================================
// Constants
// ============================================================================

const RARITY_COLORS: Record<string, string> = {
  Common: '#888888',
  Uncommon: '#00ff00',
  Rare: '#00bfff',
  VeryRare: '#ff69b4',
};

const TIER_COLORS: Record<string, string> = {
  basic: '#888888',
  standard: '#00ff00',
  deluxe: '#ffd700',
  legendary: '#ff69b4',
};

// ============================================================================
// Component
// ============================================================================

export const ChipTraderScreen: React.FC<ChipTraderScreenProps> = ({ 
  navigate, 
  traderId = 'trader_basic' 
}) => {
  // Get trader config
  const trader = useMemo(() => getTrader(traderId), [traderId]);
  
  // Mock player inventory - in real game, would come from store
  const [inventory, setInventory] = useState<Chip[]>(() => {
    // Start with some sample chips for testing
    return [...STANDARD_CHIPS.slice(0, 15)];
  });
  const [zenny, setZenny] = useState(5000);
  
  // Selected chips for trade
  const [selectedChips, setSelectedChips] = useState<Chip[]>([]);
  
  // Trade result
  const [tradeResult, setTradeResult] = useState<TradeResult | null>(null);
  const [showDialog, setShowDialog] = useState<'greeting' | 'result' | null>('greeting');
  
  // Recommended chips to trade
  const recommended = useMemo(() => {
    if (!trader) return [];
    return getRecommendedTrades(inventory, trader.requirements.chipCount);
  }, [inventory, trader]);

  // Can we execute the trade?
  const tradeValidation = useMemo(() => {
    if (!trader) return { canTrade: false, reason: 'No trader found' };
    return canTrade(trader, selectedChips, zenny);
  }, [trader, selectedChips, zenny]);

  // Toggle chip selection
  const handleToggleChip = useCallback((chip: Chip) => {
    setSelectedChips(prev => {
      const index = prev.findIndex(c => c.id === chip.id);
      if (index >= 0) {
        return [...prev.slice(0, index), ...prev.slice(index + 1)];
      }
      if (!trader || prev.length >= trader.requirements.chipCount) {
        return prev; // Don't add more than required
      }
      return [...prev, chip];
    });
  }, [trader]);

  // Select recommended chips
  const handleSelectRecommended = useCallback(() => {
    if (!trader) return;
    setSelectedChips(recommended.slice(0, trader.requirements.chipCount));
  }, [recommended, trader]);

  // Clear selection
  const handleClearSelection = useCallback(() => {
    setSelectedChips([]);
  }, []);

  // Execute trade
  const handleTrade = useCallback(() => {
    if (!trader || !tradeValidation.canTrade) return;
    
    const result = executeTrade(trader, selectedChips, zenny);
    setTradeResult(result);
    
    if (result.success && result.receivedChip) {
      // Remove traded chips from inventory
      const tradedIds = new Set(selectedChips.map(c => c.id));
      setInventory(prev => {
        const newInventory = [...prev];
        for (const tradedId of tradedIds) {
          const idx = newInventory.findIndex(c => c.id === tradedId);
          if (idx >= 0) newInventory.splice(idx, 1);
        }
        // Add received chip
        newInventory.push(result.receivedChip!);
        return newInventory;
      });
      
      // Deduct zenny
      if (trader.requirements.zennyCost) {
        setZenny(prev => prev - trader.requirements.zennyCost!);
      }
      
      // Clear selection
      setSelectedChips([]);
    }
    
    setShowDialog('result');
  }, [trader, tradeValidation.canTrade, selectedChips, zenny]);

  // Dismiss dialog
  const handleDismissDialog = useCallback(() => {
    setShowDialog(null);
    setTradeResult(null);
  }, []);

  if (!trader) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Trader not found!</Text>
        <TouchableOpacity onPress={() => navigate('Title')} style={styles.backButton}>
          <Text style={styles.backText}>{'< BACK'}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigate('Title')} style={styles.backButton}>
          <Text style={styles.backText}>{'< BACK'}</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={[styles.title, { color: TIER_COLORS[trader.tier] }]}>
            {trader.name}
          </Text>
          <Text style={styles.tierText}>{getTraderTierDescription(trader.tier)}</Text>
        </View>
        <View style={styles.zennyContainer}>
          <Text style={styles.zennyText}>{zenny}z</Text>
        </View>
      </View>

      {/* Requirements */}
      <View style={styles.requirementsBar}>
        <Text style={styles.requirementsText}>
          Trade: {trader.requirements.chipCount} chips
          {trader.requirements.zennyCost && ` + ${trader.requirements.zennyCost}z`}
          {trader.requirements.minMemory && ` (min ${trader.requirements.minMemory}MB)`}
        </Text>
        <Text style={[
          styles.validationText,
          { color: tradeValidation.canTrade ? '#00ff00' : '#ff6666' }
        ]}>
          {tradeValidation.canTrade ? '✓ Ready to trade!' : tradeValidation.reason}
        </Text>
      </View>

      <View style={styles.content}>
        {/* Left Panel: Inventory */}
        <View style={styles.inventoryPanel}>
          <View style={styles.panelHeader}>
            <Text style={styles.panelTitle}>INVENTORY ({inventory.length})</Text>
            <TouchableOpacity onPress={handleSelectRecommended}>
              <Text style={styles.actionText}>AUTO</Text>
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.chipList}>
            {inventory.map((chip, index) => {
              const isSelected = selectedChips.some(c => c.id === chip.id);
              const isRecommended = recommended.some(c => c.id === chip.id);
              
              return (
                <TouchableOpacity
                  key={`${chip.id}-${index}`}
                  style={[
                    styles.chipItem,
                    isSelected && styles.chipItemSelected,
                    isRecommended && !isSelected && styles.chipItemRecommended,
                  ]}
                  onPress={() => handleToggleChip(chip)}
                >
                  <View style={styles.chipInfo}>
                    <Text style={[styles.chipName, { color: RARITY_COLORS[chip.rarity] }]}>
                      {chip.name}
                    </Text>
                    <Text style={styles.chipDetails}>
                      {chip.type} | {chip.memoryUsage}MB | {chip.baseDamage > 0 ? `${chip.baseDamage}dmg` : 'utility'}
                    </Text>
                  </View>
                  {isSelected && <Text style={styles.selectedIndicator}>✓</Text>}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Center: Selected Chips */}
        <View style={styles.tradePanel}>
          <View style={styles.panelHeader}>
            <Text style={styles.panelTitle}>
              TRADING ({selectedChips.length}/{trader.requirements.chipCount})
            </Text>
            <TouchableOpacity onPress={handleClearSelection}>
              <Text style={styles.actionText}>CLEAR</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.selectedChipsContainer}>
            {Array.from({ length: trader.requirements.chipCount }, (_, i) => {
              const chip = selectedChips[i];
              return (
                <View key={i} style={styles.selectedChipSlot}>
                  {chip ? (
                    <TouchableOpacity 
                      style={styles.selectedChip}
                      onPress={() => handleToggleChip(chip)}
                    >
                      <Text style={[styles.selectedChipName, { color: RARITY_COLORS[chip.rarity] }]}>
                        {chip.name}
                      </Text>
                      <Text style={styles.selectedChipDetails}>{chip.memoryUsage}MB</Text>
                    </TouchableOpacity>
                  ) : (
                    <View style={styles.emptySlot}>
                      <Text style={styles.emptySlotText}>---</Text>
                    </View>
                  )}
                </View>
              );
            })}
          </View>

          {/* Trade Button */}
          <TouchableOpacity
            style={[
              styles.tradeButton,
              !tradeValidation.canTrade && styles.tradeButtonDisabled
            ]}
            onPress={handleTrade}
            disabled={!tradeValidation.canTrade}
          >
            <Text style={styles.tradeButtonText}>TRADE!</Text>
          </TouchableOpacity>

          {/* Memory total */}
          {trader.requirements.minMemory && selectedChips.length > 0 && (
            <Text style={styles.memoryTotal}>
              Total: {selectedChips.reduce((sum, c) => sum + c.memoryUsage, 0)}MB 
              / {trader.requirements.minMemory}MB required
            </Text>
          )}
        </View>

        {/* Right Panel: Odds & Info */}
        <View style={styles.infoPanel}>
          <Text style={styles.panelTitle}>RARITY ODDS</Text>
          <View style={styles.oddsContainer}>
            {Object.entries(trader.rarityWeights).map(([rarity, weight]) => (
              weight > 0 && (
                <View key={rarity} style={styles.oddsRow}>
                  <Text style={[styles.oddsRarity, { color: RARITY_COLORS[rarity] }]}>
                    {rarity}
                  </Text>
                  <View style={styles.oddsBar}>
                    <View style={[
                      styles.oddsFill,
                      { width: `${weight * 100}%`, backgroundColor: RARITY_COLORS[rarity] }
                    ]} />
                  </View>
                  <Text style={styles.oddsPercent}>{Math.round(weight * 100)}%</Text>
                </View>
              )
            ))}
          </View>
          
          <Text style={[styles.panelTitle, { marginTop: 16 }]}>POOL SIZE</Text>
          <Text style={styles.poolSize}>{trader.chipPool.length} chips</Text>
        </View>
      </View>

      {/* Dialog Overlay */}
      {showDialog && (
        <TouchableOpacity 
          style={styles.dialogOverlay}
          activeOpacity={1}
          onPress={handleDismissDialog}
        >
          <View style={styles.dialogBox}>
            {showDialog === 'greeting' && (
              <Text style={styles.dialogText}>{trader.dialogs.greeting}</Text>
            )}
            {showDialog === 'result' && tradeResult && (
              <>
                {tradeResult.success ? (
                  <>
                    <Text style={styles.dialogText}>{trader.dialogs.success}</Text>
                    <View style={styles.resultChipContainer}>
                      <Text style={styles.resultLabel}>You got:</Text>
                      <Text style={[
                        styles.resultChipName, 
                        { color: RARITY_COLORS[tradeResult.receivedChip!.rarity] }
                      ]}>
                        {tradeResult.receivedChip!.name} {tradeResult.receivedCode}
                      </Text>
                      <Text style={styles.resultChipDetails}>
                        {tradeResult.receivedChip!.type} | {tradeResult.receivedChip!.rarity}
                      </Text>
                      <Text style={styles.resultChipDesc}>
                        {tradeResult.receivedChip!.description}
                      </Text>
                    </View>
                  </>
                ) : (
                  <Text style={styles.dialogTextError}>{tradeResult.error}</Text>
                )}
              </>
            )}
            <Text style={styles.dialogDismiss}>[Tap to continue]</Text>
          </View>
        </TouchableOpacity>
      )}
    </View>
  );
};

// ============================================================================
// Styles
// ============================================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a1a',
  },
  errorText: {
    color: '#ff6666',
    fontSize: 18,
    textAlign: 'center',
    marginTop: 100,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingTop: 48,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  backButton: {
    width: 80,
  },
  backText: {
    color: '#00ffff',
    fontSize: 14,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  tierText: {
    color: '#888',
    fontSize: 10,
    marginTop: 2,
  },
  zennyContainer: {
    width: 80,
    alignItems: 'flex-end',
  },
  zennyText: {
    color: '#ffd700',
    fontSize: 14,
    fontWeight: 'bold',
  },
  requirementsBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#1a1a2e',
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  requirementsText: {
    color: '#fff',
    fontSize: 12,
  },
  validationText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    padding: 8,
  },
  inventoryPanel: {
    flex: 1,
    borderRightWidth: 1,
    borderRightColor: '#333',
  },
  panelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  panelTitle: {
    color: '#00ffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  actionText: {
    color: '#ffd700',
    fontSize: 11,
  },
  chipList: {
    flex: 1,
  },
  chipItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#222',
  },
  chipItemSelected: {
    backgroundColor: '#2a4a2a',
  },
  chipItemRecommended: {
    backgroundColor: '#2a2a4a',
  },
  chipInfo: {
    flex: 1,
  },
  chipName: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  chipDetails: {
    fontSize: 9,
    color: '#666',
    marginTop: 2,
  },
  selectedIndicator: {
    color: '#00ff00',
    fontSize: 14,
    fontWeight: 'bold',
  },
  tradePanel: {
    width: 180,
    paddingHorizontal: 8,
  },
  selectedChipsContainer: {
    marginTop: 8,
  },
  selectedChipSlot: {
    marginBottom: 4,
  },
  selectedChip: {
    backgroundColor: '#2a2a4e',
    padding: 8,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#444',
  },
  selectedChipName: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  selectedChipDetails: {
    fontSize: 9,
    color: '#666',
  },
  emptySlot: {
    backgroundColor: '#1a1a1a',
    padding: 8,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#333',
    borderStyle: 'dashed',
  },
  emptySlotText: {
    color: '#444',
    fontSize: 11,
    textAlign: 'center',
  },
  tradeButton: {
    backgroundColor: '#00aa00',
    paddingVertical: 12,
    borderRadius: 4,
    marginTop: 16,
    alignItems: 'center',
  },
  tradeButtonDisabled: {
    backgroundColor: '#333',
  },
  tradeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  memoryTotal: {
    color: '#888',
    fontSize: 10,
    textAlign: 'center',
    marginTop: 8,
  },
  infoPanel: {
    width: 120,
    borderLeftWidth: 1,
    borderLeftColor: '#333',
    padding: 8,
  },
  oddsContainer: {
    marginTop: 8,
  },
  oddsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  oddsRarity: {
    fontSize: 9,
    width: 50,
  },
  oddsBar: {
    flex: 1,
    height: 8,
    backgroundColor: '#1a1a1a',
    borderRadius: 4,
    marginHorizontal: 4,
    overflow: 'hidden',
  },
  oddsFill: {
    height: '100%',
    borderRadius: 4,
  },
  oddsPercent: {
    fontSize: 9,
    color: '#666',
    width: 28,
    textAlign: 'right',
  },
  poolSize: {
    color: '#fff',
    fontSize: 14,
    marginTop: 4,
  },
  dialogOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dialogBox: {
    backgroundColor: '#1a1a2e',
    padding: 24,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#00ffff',
    maxWidth: 300,
    alignItems: 'center',
  },
  dialogText: {
    color: '#fff',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
  },
  dialogTextError: {
    color: '#ff6666',
    fontSize: 14,
    textAlign: 'center',
  },
  resultChipContainer: {
    marginTop: 16,
    alignItems: 'center',
    backgroundColor: '#2a2a4e',
    padding: 12,
    borderRadius: 4,
    width: '100%',
  },
  resultLabel: {
    color: '#888',
    fontSize: 11,
    marginBottom: 4,
  },
  resultChipName: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  resultChipDetails: {
    color: '#888',
    fontSize: 11,
    marginTop: 2,
  },
  resultChipDesc: {
    color: '#aaa',
    fontSize: 10,
    textAlign: 'center',
    marginTop: 8,
  },
  dialogDismiss: {
    color: '#666',
    fontSize: 10,
    marginTop: 16,
  },
});

export default ChipTraderScreen;
