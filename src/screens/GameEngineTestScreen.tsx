import React from 'react';
import { StyleSheet, View, Text, Dimensions } from 'react-native';
import { GameEngine } from 'react-native-game-engine';
import { Canvas, Rect, Fill } from '@shopify/react-native-skia';

const { width, height } = Dimensions.get('window');

// Simple Skia renderer component
const SkiaRenderer = () => {
  return (
    <Canvas style={styles.canvas}>
      <Fill color="#1a1a2e" />
      <Rect x={width / 2 - 50} y={height / 2 - 50} width={100} height={100} color="#00d4ff" />
    </Canvas>
  );
};

// Entity for the game engine
const entities = {
  skiaCanvas: {
    renderer: <SkiaRenderer />,
  },
};

export default function GameEngineTestScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Game Engine Test</Text>
      <View style={styles.gameContainer}>
        <GameEngine style={styles.gameEngine} entities={entities} />
      </View>
      <Text style={styles.subtitle}>
        react-native-game-engine + @shopify/react-native-skia
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a1a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#00d4ff',
    marginBottom: 16,
  },
  gameContainer: {
    width: width * 0.9,
    height: height * 0.5,
    borderWidth: 2,
    borderColor: '#00d4ff',
    borderRadius: 8,
    overflow: 'hidden',
  },
  gameEngine: {
    flex: 1,
  },
  canvas: {
    flex: 1,
  },
  subtitle: {
    fontSize: 12,
    color: '#666',
    marginTop: 16,
    textAlign: 'center',
  },
});
