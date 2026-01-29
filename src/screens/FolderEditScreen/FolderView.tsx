import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { ChipInstance, Element } from '@/types/chip';

interface FolderViewProps {
  folder: ChipInstance[];
  onRemove: (index: number) => void;
  selectedIndex: number | null;
  onSelect: (index: number) => void;
}

const ELEMENT_COLORS: Record<Element, string> = {
  Fire: '#FF4444',
  Aqua: '#4444FF',
  Elec: '#FFFF00',
  Wood: '#44FF44',
  Null: '#AAAAAA',
};

const GRID_COLS = 6;
const GRID_ROWS = 5;
const MAX_FOLDER_SIZE = 30;

const ChipSlot: React.FC<{
  chip?: ChipInstance;
  index: number;
  isSelected: boolean;
  onPress: () => void;
}> = ({ chip, index, isSelected, onPress }) => {
  return (
    <TouchableOpacity
      style={[
        styles.slot,
        isSelected && styles.selectedSlot,
        chip && { borderColor: ELEMENT_COLORS[chip.chip.element] },
      ]}
      onPress={onPress}
    >
      {chip ? (
        <>
          <View style={[styles.chipIcon, { backgroundColor: ELEMENT_COLORS[chip.chip.element] }]}>
            <Text style={styles.chipInitial}>{chip.chip.name.charAt(0)}</Text>
          </View>
          <Text style={styles.chipCode}>{chip.code}</Text>
        </>
      ) : (
        <Text style={styles.emptySlot}>{index + 1}</Text>
      )}
    </TouchableOpacity>
  );
};

export const FolderView: React.FC<FolderViewProps> = ({
  folder,
  onRemove,
  selectedIndex,
  onSelect,
}) => {
  const slots = Array.from({ length: MAX_FOLDER_SIZE }, (_, i) => folder[i] || null);
  
  const handlePress = (index: number) => {
    if (selectedIndex === index && folder[index]) {
      // Remove on double tap
      onRemove(index);
    } else {
      onSelect(index);
    }
  };
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerText}>FOLDER</Text>
        <Text style={styles.countText}>{folder.length}/{MAX_FOLDER_SIZE}</Text>
      </View>
      
      <View style={styles.grid}>
        {slots.map((chip, index) => (
          <ChipSlot
            key={index}
            chip={chip ?? undefined}
            index={index}
            isSelected={selectedIndex === index}
            onPress={() => handlePress(index)}
          />
        ))}
      </View>
      
      <Text style={styles.hint}>Tap chip to select, tap again to remove</Text>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  headerText: {
    color: '#00ffff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  countText: {
    color: '#88ff88',
    fontSize: 14,
    fontWeight: 'bold',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  slot: {
    width: '15%',
    aspectRatio: 1,
    backgroundColor: '#2a2a4e',
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#3a3a5e',
    marginBottom: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedSlot: {
    borderColor: '#00ffff',
    backgroundColor: '#3a3a6e',
  },
  chipIcon: {
    width: '70%',
    aspectRatio: 1,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipInitial: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  chipCode: {
    color: '#fff',
    fontSize: 8,
    marginTop: 2,
  },
  emptySlot: {
    color: '#444',
    fontSize: 10,
  },
  hint: {
    color: '#666',
    fontSize: 10,
    textAlign: 'center',
    marginTop: 8,
  },
});
