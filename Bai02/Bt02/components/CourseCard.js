
import React from 'react';
import { View, Text } from 'react-native';

export default function CourseCard({ name }) {
  return (
    <View style={{
      padding: 12,
      marginVertical: 5,
      backgroundColor: '#e0e7ff',
      borderRadius: 8,
    }}>
      <Text>{name}</Text>
    </View>
  );
}
