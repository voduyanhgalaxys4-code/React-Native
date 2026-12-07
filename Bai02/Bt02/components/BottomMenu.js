
import React from 'react';
import { View, Text } from 'react-native';

export default function BottomMenu() {
  return (
    <View style={{
      flexDirection: 'row',
      justifyContent: 'space-around',
      padding: 15,
      borderTopWidth: 1,
      borderColor: '#ddd',
    }}>
      <Text>Home</Text>
      <Text>Courses</Text>
      <Text>Profile</Text>
    </View>
  );
}
