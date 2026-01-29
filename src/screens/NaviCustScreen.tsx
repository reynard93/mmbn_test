/**
 * NaviCustScreen - NaviCustomizer program placement screen
 * 
 * Allows players to customize MegaMan with NaviCust programs
 * that provide passive abilities, stat boosts, and special effects.
 */

import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, StatusBar } from 'react-native';
import { NaviCustGrid, type PlacedProgram, type NaviCustResult } from '@/game/navicust/NaviCustGrid';
import { 
  NAVICUST_PROGRAMS, 
  getProgramShape,
  type NaviCustProgram,
  type ProgramColor 
} from '@/data/navicust/naviCustParts';

// ============================================================================
// Types
// ============================================================================

type Screen = 'Title' | 'Battle' | 'FolderEdit' | 'Overworld' | 'NaviCust' | 'ChipTrader';

interface NaviCustScreenProps {
  navigate: (screen: Screen) => void;
}

// ============================================================================
// Constants
// ============================================================================

const GRID_SIZE = 5;
const CELL_SIZE = 48;

const COLOR_MAP: Record<ProgramColor, string> = {
  white: '#e0e0e0',
  pink: '#ff69b4',
  yellow: '#ffd700',
  green: '#00ff00',
  blue: '#00bfff',
  red: '#ff4444',
};

const COMMAND_LINE_COLORS: Record<string, ProgramColor> = {
  // Horizontal center line (pink)
  '0,2': 'pink', '1,2': 'pink', '2,2': 'pink', '3,2': 'pink', '4,2': 'pink',
  // Vertical center line (yellow top, blue bottom)
  '2,0': 'yellow', '2,1': 'yellow', '2,3': 'blue', '2,4': 'blue',
  // Corners
  '0,0': 'green', '4,0': 'red', '0,4': 'red', '4,4': 'green',
};

// ============================================================================
// Component
// ============================================================================

export const NaviCustScreen: React.FC<NaviCustScreenProps> = ({ navigate }) => {
  // Grid state
  const [grid] = useState(() => new NaviCustGrid(GRID_SIZE, GRID_SIZE));
  const [placedPrograms, setPlacedPrograms] = useState<PlacedProgram[]>([]);
  const [selectedProgram, setSelectedProgram] = useState<NaviCustProgram | null>(null);
  const [selectedRotation, setSelectedRotation] = useState<0 | 90 | 180 | 270>(0);
  const [gridVersion, setGridVersion] = useState(0);

  // Calculate effects
  const effects = useMemo(() => {
    return grid.calculateEffects();
  }, [gridVersion]);

  // Available programs (not yet placed)
  const availablePrograms = useMemo(() => {
    const placedIds = new Set(placedPrograms.map(p => p.program.id));
    return NAVICUST_PROGRAMS.filter(p => !placedIds.has(p.id));
  }, [placedPrograms]);

  // Handle grid cell tap
  const handleCellTap = useCallback((x: number, y: number) => {
    if (!selectedProgram) return;

    if (grid.canPlaceProgram(selectedProgram, x, y, selectedRotation)) {
      grid.placeProgram(selectedProgram, x, y, selectedRotation);
      setPlacedPrograms(grid.getPlacedPrograms());
      setSelectedProgram(null);
      setSelectedRotation(0);
      setGridVersion(v => v + 1);
    }
  }, [grid, selectedProgram, selectedRotation]);

  // Handle removing placed program
  const handleRemoveProgram = useCallback((programId: number) => {
    grid.removeProgram(programId);
    setPlacedPrograms(grid.getPlacedPrograms());
    setGridVersion(v => v + 1);
  }, [grid]);

  // Handle rotation
  const handleRotate = useCallback(() => {
    setSelectedRotation(r => ((r + 90) % 360) as 0 | 90 | 180 | 270);
  }, []);

  // Render grid cell
  const renderCell = (x: number, y: number) => {
    const cell = grid.getCell(x, y);
    const key = `${x},${y}`;
    const commandLineColor = COMMAND_LINE_COLORS[key];
    
    let backgroundColor = '#1a1a2e';
    let borderColor = '#333';
    
    // Command line background
    if (commandLineColor) {
      backgroundColor = COLOR_MAP[commandLineColor] + '40'; // 40 = 25% opacity
      borderColor = COLOR_MAP[commandLineColor];
    }
    
    // Occupied cell
    if (cell?.programId !== null && cell?.programId !== undefined) {
      const placed = placedPrograms.find(p => p.program.id === cell.programId);
      if (placed) {
        backgroundColor = COLOR_MAP[placed.program.color];
        if (cell.isBugged) {
          borderColor = '#ff0000';
        }
      }
    }

    // Preview placement
    if (selectedProgram) {
      const shape = getProgramShape(selectedProgram);
      // Check if this cell would be covered by the selected program at various positions
      // For simplicity, we'll just highlight cells when tapped
    }

    return (
      <TouchableOpacity
        key={key}
        style={[
          styles.cell,
          { 
            backgroundColor, 
            borderColor,
            width: CELL_SIZE, 
            height: CELL_SIZE 
          }
        ]}
        onPress={() => handleCellTap(x, y)}
      >
        {cell?.programId !== null && cell?.programId !== undefined && (
          <Text style={styles.cellText}>
            {placedPrograms.find(p => p.program.id === cell.programId)?.program.name.slice(0, 2)}
          </Text>
        )}
      </TouchableOpacity>
    );
  };

  // Render program shape preview
  const renderProgramShape = (program: NaviCustProgram, small: boolean = false) => {
    const shape = getProgramShape(program);
    const size = small ? 8 : 12;
    const color = COLOR_MAP[program.color];

    return (
      <View style={styles.shapePreview}>
        {shape.map((row, y) => (
          <View key={y} style={styles.shapeRow}>
            {row.map((filled, x) => (
              <View
                key={x}
                style={[
                  styles.shapeCell,
                  {
                    width: size,
                    height: size,
                    backgroundColor: filled ? color : 'transparent',
                    borderColor: filled ? color : 'transparent',
                  }
                ]}
              />
            ))}
          </View>
        ))}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigate('Title')} style={styles.backButton}>
          <Text style={styles.backText}>{'< BACK'}</Text>
        </TouchableOpacity>
        <Text style={styles.title}>NAVI CUSTOMIZER</Text>
        <TouchableOpacity onPress={handleRotate} style={styles.rotateButton}>
          <Text style={styles.rotateText}>ROTATE</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {/* Left Panel: Program List */}
        <View style={styles.programPanel}>
          <Text style={styles.panelTitle}>PROGRAMS</Text>
          <ScrollView style={styles.programList}>
            {availablePrograms.map(program => (
              <TouchableOpacity
                key={program.id}
                style={[
                  styles.programItem,
                  selectedProgram?.id === program.id && styles.programItemSelected
                ]}
                onPress={() => setSelectedProgram(
                  selectedProgram?.id === program.id ? null : program
                )}
              >
                <View style={styles.programItemContent}>
                  {renderProgramShape(program, true)}
                  <View style={styles.programInfo}>
                    <Text style={[styles.programName, { color: COLOR_MAP[program.color] }]}>
                      {program.name}
                    </Text>
                    <Text style={styles.programEffect}>{program.description}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Center: Grid */}
        <View style={styles.gridContainer}>
          <View style={styles.grid}>
            {Array.from({ length: GRID_SIZE }, (_, y) => (
              <View key={y} style={styles.gridRow}>
                {Array.from({ length: GRID_SIZE }, (_, x) => renderCell(x, y))}
              </View>
            ))}
          </View>
          
          {/* Selected program preview */}
          {selectedProgram && (
            <View style={styles.selectedPreview}>
              <Text style={styles.selectedText}>
                Placing: {selectedProgram.name}
              </Text>
              {renderProgramShape(selectedProgram)}
            </View>
          )}
        </View>

        {/* Right Panel: Placed Programs & Stats */}
        <View style={styles.statsPanel}>
          <Text style={styles.panelTitle}>ACTIVE</Text>
          
          {/* Placed programs */}
          <ScrollView style={styles.placedList}>
            {placedPrograms.map(placed => (
              <TouchableOpacity
                key={placed.program.id}
                style={[
                  styles.placedItem,
                  placed.isIllegal && styles.placedItemBugged
                ]}
                onPress={() => handleRemoveProgram(placed.program.id)}
              >
                <Text style={[styles.placedName, { color: COLOR_MAP[placed.program.color] }]}>
                  {placed.program.name}
                </Text>
                {placed.isIllegal && <Text style={styles.bugIndicator}>BUG!</Text>}
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Stats */}
          <View style={styles.statsContainer}>
            <Text style={styles.statsTitle}>STATS</Text>
            {effects.hpBonus > 0 && (
              <Text style={styles.statLine}>HP +{effects.hpBonus}</Text>
            )}
            {effects.attackBonus > 0 && (
              <Text style={styles.statLine}>ATK +{effects.attackBonus}</Text>
            )}
            {effects.chargeBonus > 0 && (
              <Text style={styles.statLine}>CHG +{effects.chargeBonus}</Text>
            )}
            {effects.rapidBonus > 0 && (
              <Text style={styles.statLine}>RPD +{effects.rapidBonus}</Text>
            )}
            {effects.customBonus > 0 && (
              <Text style={styles.statLine}>CUST +{effects.customBonus}</Text>
            )}
            
            {/* Abilities */}
            {effects.abilities.size > 0 && (
              <View style={styles.abilitiesContainer}>
                <Text style={styles.statsTitle}>ABILITIES</Text>
                {Array.from(effects.abilities).map(ability => (
                  <Text key={ability} style={styles.abilityText}>{ability}</Text>
                ))}
              </View>
            )}

            {/* Bugs */}
            {effects.bugs.size > 0 && (
              <View style={styles.bugsContainer}>
                <Text style={styles.bugsTitle}>BUGS!</Text>
                {Array.from(effects.bugs).map(bug => (
                  <Text key={bug} style={styles.bugText}>{bug}</Text>
                ))}
              </View>
            )}
          </View>
        </View>
      </View>

      {/* Legend */}
      <View style={styles.legend}>
        <Text style={styles.legendTitle}>Command Lines:</Text>
        {Object.entries(COLOR_MAP).map(([color, hex]) => (
          <View key={color} style={styles.legendItem}>
            <View style={[styles.legendColor, { backgroundColor: hex }]} />
            <Text style={styles.legendText}>{color}</Text>
          </View>
        ))}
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
    backgroundColor: '#0a0a1a',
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
  title: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  rotateButton: {
    width: 80,
    alignItems: 'flex-end',
  },
  rotateText: {
    color: '#ffd700',
    fontSize: 14,
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    padding: 8,
  },
  programPanel: {
    width: 160,
    borderRightWidth: 1,
    borderRightColor: '#333',
  },
  panelTitle: {
    color: '#00ffff',
    fontSize: 14,
    fontWeight: 'bold',
    padding: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  programList: {
    flex: 1,
  },
  programItem: {
    padding: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#222',
  },
  programItemSelected: {
    backgroundColor: '#2a2a4e',
  },
  programItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  programInfo: {
    flex: 1,
  },
  programName: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  programEffect: {
    fontSize: 10,
    color: '#888',
    marginTop: 2,
  },
  shapePreview: {
    alignItems: 'center',
  },
  shapeRow: {
    flexDirection: 'row',
  },
  shapeCell: {
    borderWidth: 1,
    margin: 0.5,
  },
  gridContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: {
    borderWidth: 2,
    borderColor: '#00ffff',
    backgroundColor: '#0a0a1a',
  },
  gridRow: {
    flexDirection: 'row',
  },
  cell: {
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cellText: {
    color: '#000',
    fontSize: 10,
    fontWeight: 'bold',
  },
  selectedPreview: {
    marginTop: 16,
    alignItems: 'center',
  },
  selectedText: {
    color: '#ffd700',
    fontSize: 12,
    marginBottom: 8,
  },
  statsPanel: {
    width: 140,
    borderLeftWidth: 1,
    borderLeftColor: '#333',
  },
  placedList: {
    maxHeight: 150,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  placedItem: {
    padding: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#222',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  placedItemBugged: {
    backgroundColor: '#4a2020',
  },
  placedName: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  bugIndicator: {
    color: '#ff0000',
    fontSize: 10,
    fontWeight: 'bold',
  },
  statsContainer: {
    padding: 8,
  },
  statsTitle: {
    color: '#00ffff',
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLine: {
    color: '#00ff00',
    fontSize: 11,
    marginVertical: 1,
  },
  abilitiesContainer: {
    marginTop: 8,
  },
  abilityText: {
    color: '#ffd700',
    fontSize: 10,
    marginVertical: 1,
  },
  bugsContainer: {
    marginTop: 8,
  },
  bugsTitle: {
    color: '#ff0000',
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  bugText: {
    color: '#ff6666',
    fontSize: 10,
    marginVertical: 1,
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderTopWidth: 1,
    borderTopColor: '#333',
    gap: 12,
  },
  legendTitle: {
    color: '#888',
    fontSize: 10,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 2,
  },
  legendText: {
    color: '#888',
    fontSize: 10,
  },
});

export default NaviCustScreen;
