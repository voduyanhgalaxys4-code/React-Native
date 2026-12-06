
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function ProductCard({ product }) {
  return (
    <View style={styles.card}>
      <Text style={styles.icon}>{product.icon}</Text>

      <Text style={styles.name}>{product.name}</Text>

      <Text style={styles.description}>
        {product.description}
      </Text>

      <Text style={styles.price}>{product.price}</Text>

      <View style={styles.tag}>
        <Text style={styles.tagText}>SẢN PHẨM</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minHeight: 175,
    backgroundColor: '#242424',
    borderWidth: 2,
    borderColor: '#FFD700',
    borderRadius: 8,
    padding: 12,
    margin: 5,
    justifyContent: 'space-between',
  },
  icon: {
    fontSize: 34,
    textAlign: 'center',
    marginBottom: 8,
  },
  name: {
    color: '#FFD700',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  description: {
    color: '#BBBBBB',
    fontSize: 12,
    textAlign: 'center',
    marginVertical: 6,
  },
  price: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  tag: {
    backgroundColor: '#FFD700',
    padding: 5,
    marginTop: 8,
    alignItems: 'center',
  },
  tagText: {
    color: '#171717',
    fontSize: 10,
    fontWeight: 'bold',
  },
});
