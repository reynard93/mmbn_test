import React from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { Chip, Element } from '@/types/chip';

interface ChipListProps {
  chips: Chip[];
  ownedCounts: Map<number, number>;
  folderCounts: Map<number, number>;
  onSelect: (chip: Chip) => void;
  selectedChipId?: number | null;
  canAdd: (chipId: number) => boolean;
}

const ELEMENT_COLORS: Record<Element, string> = {
  Fire: '#FF4444',
  Aqua: '#4444FF',
  Elec: '#FFFF00',
  Wood: '#44FF44',
  Null: '#AAAAAA',
};

const ChipRow: React.FC<{
  chip: Chip;
  owned: number;
  inFolder: number;
  isSelected: boolean;
  canAdd: boolean;
  onPress: () => void;
}> = ({ chip, owned, inFolder, isSelected, canAdd, onPress }) => {
  return (
    <TouchableOpacity
      style={[
        styles.chipRow,
        isSelected && styles.selectedRow,
        !canAdd && styles.disabledRow,
      ]}
      onPress={onPress}
      disabled={!canAdd}
    >
      {/* Chip Icon placeholder */}
      <View style={[styles.chipIcon, { backgroundColor: ELEMENT_COLORS[chip.element] }]}>
        <Text style={styles.chipIconText}>{chip.name.charAt(0)}</Text>
      </View>
      
      {/* Chip Name */}
      <View style={styles.chipInfo}>
        <Text style={styles.chipName} numberOfLines={1}>{chip.name}</Text>
        <Text style={styles.chipCodes}>{chip.codes.join(' ')}</Text>
      </View>
      
      {/* Damage */}
      <Text style={styles.chipDamage}>
        {chip.baseDamage > 0 ? chip.baseDamage : '-'}
      </Text>
      
      {/* Count */}
      <Text style={styles.chipCount}>
        {inFolder}/{owned}
      </Text>
    </TouchableOpacity>
  );
};

export const ChipList: React.FC<ChipListProps> = ({
  chips,
  ownedCounts,
  folderCounts,
  onSelect,
  selectedChipId,
  canAdd,
}) => {
  // Filter to only owned chips
  const ownedChips = chips.filter(chip => (ownedCounts.get(chip.id) ?? 0) > 0);
  
  const renderItem = ({ item }: { item: Chip }) => (
    <ChipRow
      chip={item}
      owned={ownedCounts.get(item.id) ?? 0}
      inFolder={folderCounts.get(item.id) ?? 0}
      isSelected={selectedChipId === item.id}
      canAdd={canAdd(item.id)}
      onPress={() => onSelect(item)}
    />
  );
  
  return (
    <View style={styles.container}>
      <Text style={styles.header}>CHIP LIBRARY</Text>
      <FlatList
        data={ownedChips}
        renderItem={renderItem}
        keyExtractor={item => String(item.id)}
        showsVerticalScrollIndicator={true}
        style={styles.list}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    borderRadius: 8,
    padding: 8,
  },
  header: {
    color: '#00ffff',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  list: {
    flex: 1,
  },
  chipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    marginBottom: 4,
    backgroundColor: '#2a2a4e',
    borderRadius: 4,
  },
  selectedRow: {
    backgroundColor: '#4a4a8e',
    borderColor: '#00ffff',
    borderWidth: 1,
  },
  disabledRow: {
    opacity: 0.5,
  },
  chipIcon: {
    width: 32,
    height: 32,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  chipIconText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  chipInfo: {
    flex: 1,
  },
  chipName: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  chipCodes: {
    color: '#888',
    fontSize: 10,
  },
  chipDamage: {
    color: '#ff8800',
    fontSize: 12,
    fontWeight: 'bold',
    width: 40,
    textAlign: 'right',
  },
  chipCount: {
    color: '#88ff88',
    fontSize: 12,
    width: 30,
    textAlign: 'right',
  },
});
