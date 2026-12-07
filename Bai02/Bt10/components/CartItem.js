
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';

const CartItem = ({
  item,
  onIncrease,
  onDecrease,
  onRemove,
}) => {
  return (
    <View style={styles.container}>
      <Text style={styles.emoji}>{item.emoji}</Text>

      <View style={styles.info}>
        <Text style={styles.name}>{item.name}</Text>

        <Text style={styles.price}>
          {item.price.toLocaleString('vi-VN')}đ
        </Text>

        <View style={styles.quantityRow}>
          <TouchableOpacity
            style={styles.quantityButton}
            onPress={onDecrease}
          >
            <Text style={styles.buttonText}>-</Text>
          </TouchableOpacity>

          <Text style={styles.quantity}>{item.quantity}</Text>

          <TouchableOpacity
            style={styles.quantityButton}
            onPress={onIncrease}
          >
            <Text style={styles.buttonText}>+</Text>
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity
        style={styles.removeButton}
        onPress={onRemove}
      >
        <Text style={styles.removeText}>X</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#26344D',
    borderWidth: 2,
    borderColor: '#35D0BA',
    padding: 12,
    marginVertical: 6,
  },
  emoji: {
    fontSize: 35,
    marginRight: 12,
  },
  info: {
    flex: 1,
  },
  name: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13,
  },
  price: {
    color: '#FFD166',
    fontWeight: 'bold',
    marginVertical: 5,
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quantityButton: {
    backgroundColor: '#35D0BA',
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  buttonText: {
    color: '#172033',
    fontWeight: 'bold',
    fontSize: 18,
  },
  quantity: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginHorizontal: 12,
  },
  removeButton: {
    backgroundColor: '#E85D75',
    padding: 9,
    marginLeft: 8,
  },
  removeText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});

export default CartItem;
