
import React from 'react';
import { View, Text } from 'react-native';

export default function StatCard({ title, value }) {
  return (
    <View style={{
      flex: 1,
      padding: 15,
      margin: 5,
      backgroundColor: '#e0e7ff',
      borderRadius: 8,
    }}>
      <Text>{value}</Text>
      <Text>{title}</Text>
    </View>
  );
}
