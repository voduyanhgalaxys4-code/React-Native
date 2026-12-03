
import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from 'react-native';

export default function Flashcard({ word }) {
  const animatedValue = useRef(new Animated.Value(0)).current;
  const [flipped, setFlipped] = useState(false);

  const flipCard = () => {
    const toValue = flipped ? 0 : 180;

    Animated.timing(animatedValue, {
      toValue,
      duration: 500,
      useNativeDriver: true,
    }).start();

    setFlipped(!flipped);
  };

  const frontRotation = animatedValue.interpolate({
    inputRange: [0, 180],
    outputRange: ['0deg', '180deg'],
  });

  const backRotation = animatedValue.interpolate({
    inputRange: [0, 180],
    outputRange: ['180deg', '360deg'],
  });

  const frontOpacity = animatedValue.interpolate({
    inputRange: [0, 89, 90, 180],
    outputRange: [1, 1, 0, 0],
  });

  const backOpacity = animatedValue.interpolate({
    inputRange: [0, 90, 91, 180],
    outputRange: [0, 0, 1, 1],
  });

  return (
    <TouchableOpacity
      activeOpacity={1}
      onPress={flipCard}
      style={styles.container}
    >
      <View style={styles.cardContainer}>

        {/* MẶT TRƯỚC */}
        <Animated.View
          style={[
            styles.card,
            styles.front,
            {
              transform: [
                { perspective: 1000 },
                { rotateY: frontRotation },
              ],
              opacity: frontOpacity,
            },
          ]}
        >
          <Text style={styles.label}>★ ENGLISH WORD ★</Text>

          <Text style={styles.emoji}>📖</Text>

          <Text style={styles.word}>
            {word.en}
          </Text>

          <Text style={styles.phonetic}>
            {word.phonetic}
          </Text>

          <View style={styles.divider} />

          <Text style={styles.hint}>
            TAP TO REVEAL
          </Text>
        </Animated.View>

        {/* MẶT SAU */}
        <Animated.View
          style={[
            styles.card,
            styles.back,
            {
              transform: [
                { perspective: 1000 },
                { rotateY: backRotation },
              ],
              opacity: backOpacity,
            },
          ]}
        >
          <Text style={styles.label}>★ VIETNAMESE ★</Text>

          <Text style={styles.emoji}>💎</Text>

          <Text style={styles.meaning}>
            {word.vi}
          </Text>

          <View style={styles.divider} />

          <Text style={styles.hint}>
            TAP TO FLIP BACK
          </Text>
        </Animated.View>

      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: 310,
    marginVertical: 10,
  },
  cardContainer: {
    flex: 1,
  },
  card: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    backgroundColor: '#FFF9E9',
    borderWidth: 5,
    borderColor: '#29205F',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    elevation: 8,
    backfaceVisibility: 'hidden',
  },
  front: {
    backgroundColor: '#FFF9E9',
  },
  back: {
    backgroundColor: '#FFE5A3',
  },
  label: {
    color: '#5145D8',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 2,
    marginBottom: 20,
  },
  emoji: {
    fontSize: 55,
    marginBottom: 12,
  },
  word: {
    color: '#29205F',
    fontSize: 38,
    fontWeight: '900',
    textAlign: 'center',
  },
  phonetic: {
    color: '#5145D8',
    fontSize: 17,
    fontWeight: '700',
    marginTop: 10,
  },
  meaning: {
    color: '#29205F',
    fontSize: 32,
    fontWeight: '900',
    textAlign: 'center',
  },
  divider: {
    width: '80%',
    height: 4,
    backgroundColor: '#BBA8F5',
    marginVertical: 22,
  },
  hint: {
    color: '#8275B5',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 2,
  },
});
