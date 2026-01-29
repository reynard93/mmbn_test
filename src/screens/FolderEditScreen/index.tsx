import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, StatusBar } from 'react-native';
import { ChipList } from './ChipList';
import { FolderView } from './FolderView';
import { useFolderStore } from '@/store/folderStore';
import { ALL_CHIPS } from '@/data/chips';
import { Chip, ChipCode } from '@/types/chip';

// Simple SafeAreaView replacement
const SafeAreaView: React.FC<{ style?: any; children: React.ReactNode }> = ({ style, children }) => (
  <View style={[{ flex: 1, paddingTop: StatusBar.currentHeight || 44 }, style]}>
    {children}
  </View>
);

type Screen = 'Title' | 'Battle' | 'FolderEdit';

interface FolderEditScreenProps {
  navigate: (screen: Screen) => void;
}

export const FolderEditScreen: React.FC<FolderEditScreenProps> = ({ navigate }) => {
  const {
    library,
    folder,
    addChipToFolder,
    removeChipFromFolder,
    canAddChip,
    getChipInFolderCount,
    initializeStarterFolder,
  } = useFolderStore();
  
  const [selectedFolderIndex, setSelectedFolderIndex] = useState<number | null>(null);
  const [selectedLibraryChip, setSelectedLibraryChip] = useState<Chip | null>(null);
  const [showCodePicker, setShowCodePicker] = useState(false);
  
  // Initialize folder on first load
  useEffect(() => {
    if (folder.length === 0 && library.size === 0) {
      initializeStarterFolder();
    }
  }, []);
  
  // Calculate folder counts for each chip
  const folderCounts = useMemo(() => {
    const counts = new Map<number, number>();
    folder.forEach(ci => {
      counts.set(ci.chip.id, (counts.get(ci.chip.id) ?? 0) + 1);
    });
    return counts;
  }, [folder]);
  
  const handleLibrarySelect = (chip: Chip) => {
    if (!canAddChip(chip.id)) return;
    
    const firstCode = chip.codes[0];
    if (chip.codes.length === 1 && firstCode) {
      // Only one code, add directly
      addChipToFolder(chip.id, firstCode);
    } else {
      // Multiple codes, show picker
      setSelectedLibraryChip(chip);
      setShowCodePicker(true);
    }
  };
  
  const handleCodeSelect = (code: ChipCode) => {
    if (selectedLibraryChip) {
      addChipToFolder(selectedLibraryChip.id, code);
    }
    setShowCodePicker(false);
    setSelectedLibraryChip(null);
  };
  
  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigate('Title')} style={styles.backButton}>
          <Text style={styles.backText}>{'< BACK'}</Text>
        </TouchableOpacity>
        <Text style={styles.title}>FOLDER EDIT</Text>
        <View style={styles.backButton} />
      </View>
      
      {/* Main Content */}
      <View style={styles.content}>
        {/* Left: Chip Library */}
        <View style={styles.libraryPanel}>
          <ChipList
            chips={ALL_CHIPS}
            ownedCounts={library}
            folderCounts={folderCounts}
            onSelect={handleLibrarySelect}
            selectedChipId={selectedLibraryChip?.id}
            canAdd={canAddChip}
          />
        </View>
        
        {/* Right: Folder View */}
        <View style={styles.folderPanel}>
          <FolderView
            folder={folder}
            onRemove={removeChipFromFolder}
            selectedIndex={selectedFolderIndex}
            onSelect={setSelectedFolderIndex}
          />
        </View>
      </View>
      
      {/* Chip Details Panel */}
      <View style={styles.detailsPanel}>
        {selectedFolderIndex !== null && folder[selectedFolderIndex] && (
          <View style={styles.chipDetails}>
            <Text style={styles.detailName}>{folder[selectedFolderIndex].chip.name}</Text>
            <Text style={styles.detailDesc}>{folder[selectedFolderIndex].chip.description}</Text>
            <Text style={styles.detailDamage}>
              DMG: {folder[selectedFolderIndex].chip.baseDamage || '-'} | 
              MB: {folder[selectedFolderIndex].chip.memoryUsage}
            </Text>
          </View>
        )}
      </View>
      
      {/* Code Picker Modal */}
      <Modal visible={showCodePicker} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Code</Text>
            <View style={styles.codeGrid}>
              {selectedLibraryChip?.codes.map(code => (
                <TouchableOpacity
                  key={code}
                  style={styles.codeButton}
                  onPress={() => handleCodeSelect(code)}
                >
                  <Text style={styles.codeText}>{code}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setShowCodePicker(false)}
            >
              <Text style={styles.cancelText}>CANCEL</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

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
  content: {
    flex: 1,
    flexDirection: 'row',
    padding: 8,
    gap: 8,
  },
  libraryPanel: {
    flex: 1,
  },
  folderPanel: {
    flex: 1,
  },
  detailsPanel: {
    height: 80,
    backgroundColor: '#1a1a2e',
    margin: 8,
    borderRadius: 8,
    padding: 12,
  },
  chipDetails: {
    flex: 1,
  },
  detailName: {
    color: '#00ffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  detailDesc: {
    color: '#aaa',
    fontSize: 12,
    marginTop: 4,
  },
  detailDamage: {
    color: '#ff8800',
    fontSize: 12,
    marginTop: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    padding: 20,
    minWidth: 200,
  },
  modalTitle: {
    color: '#00ffff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
  },
  codeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  codeButton: {
    width: 48,
    height: 48,
    backgroundColor: '#3a3a6e',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  codeText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  cancelButton: {
    marginTop: 16,
    padding: 12,
    backgroundColor: '#4a2a2a',
    borderRadius: 8,
  },
  cancelText: {
    color: '#ff6666',
    textAlign: 'center',
    fontWeight: 'bold',
  },
});

export default FolderEditScreen;
