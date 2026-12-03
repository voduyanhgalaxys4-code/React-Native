
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function ProgressBar({ current, total }) {
  const percentage = total > 0
    ? Math.round((current / total) * 100)
    : 0;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>★ LEARNING PROGRESS</Text>
        <Text style={styles.count}>
          {current}/{total}
        </Text>
      </View>

      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            { width: `${percentage}%` },
          ]}
        />
      </View>

      <Text style={styles.percentage}>
        {percentage}% COMPLETED
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFF9E9',
    borderWidth: 4,
    borderColor: '#29205F',
    padding: 14,
    marginVertical: 10,
    elevation: 5,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    color: '#5145D8',
    fontSize: 11,
    fontWeight: '900',
  },
  count: {
    color: '#29205F',
    fontSize: 16,
    fontWeight: '900',
  },
  track: {
    height: 20,
    backgroundColor: '#DCD5F7',
    borderWidth: 3,
    borderColor: '#29205F',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: '#69D68A',
  },
  percentage: {
    color: '#5145D8',
    fontSize: 10,
    fontWeight: '900',
    textAlign: 'right',
    marginTop: 8,
  },
});
