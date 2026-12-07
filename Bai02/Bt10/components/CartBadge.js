
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const CartBadge = ({ count }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.cartIcon}>🛒</Text>

      {count > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {count > 99 ? '99+' : count}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    padding: 8,
  },
  cartIcon: {
    fontSize: 27,
  },
  badge: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: '#E85D75',
    borderWidth: 2,
    borderColor: '#FFD166',
    minWidth: 20,
    height: 20,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
});

export default CartBadge;
