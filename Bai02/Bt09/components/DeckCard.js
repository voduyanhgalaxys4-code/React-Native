
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';

export default function DeckCard({ deck, onPress }) {
  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.8}
      onPress={onPress}
    >
      <View style={[styles.iconBox, { backgroundColor: deck.color }]}>
        <Text style={styles.icon}>{deck.icon}</Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>{deck.title}</Text>

        <Text style={styles.subtitle}>
          {deck.subtitle}
        </Text>

        <View style={styles.tag}>
          <Text style={styles.tagText}>
            {deck.words.length} FLASHCARDS
          </Text>
        </View>
      </View>

      <View style={styles.arrowBox}>
        <Text style={styles.arrow}>▶</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF9E9',
    borderWidth: 4,
    borderColor: '#29205F',
    padding: 13,
    marginBottom: 14,
    elevation: 5,
  },
  iconBox: {
    width: 62,
    height: 62,
    borderWidth: 3,
    borderColor: '#29205F',
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: {
    fontSize: 32,
  },
  content: {
    flex: 1,
    marginLeft: 13,
  },
  title: {
    fontSize: 17,
    fontWeight: '900',
    color: '#30256D',
  },
  subtitle: {
    fontSize: 12,
    color: '#625A83',
    fontWeight: '700',
    marginTop: 4,
  },
  tag: {
    alignSelf: 'flex-start',
    backgroundColor: '#5145D8',
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginTop: 7,
    borderWidth: 2,
    borderColor: '#29205F',
  },
  tagText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '900',
  },
  arrowBox: {
    width: 30,
    height: 35,
    backgroundColor: '#F6C85F',
    borderWidth: 2,
    borderColor: '#29205F',
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrow: {
    color: '#29205F',
    fontSize: 16,
    fontWeight: '900',
  },
});
