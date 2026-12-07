
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';

const CartSummary = ({
  totalQuantity,
  totalPrice,
  onCheckout,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Text style={styles.label}>TOTAL ITEMS</Text>
        <Text style={styles.value}>{totalQuantity}</Text>
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>TOTAL PRICE</Text>
        <Text style={styles.totalPrice}>
          {totalPrice.toLocaleString('vi-VN')}đ
        </Text>
      </View>

      <TouchableOpacity
        style={[
          styles.button,
          totalQuantity === 0 && styles.disabledButton,
        ]}
        onPress={onCheckout}
        disabled={totalQuantity === 0}
      >
        <Text style={styles.buttonText}>
          CHECKOUT ▶
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#26344D',
    borderWidth: 3,
    borderColor: '#FFD166',
    padding: 15,
    marginTop: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 8,
  },
  label: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13,
  },
  value: {
    color: '#35D0BA',
    fontWeight: 'bold',
    fontSize: 15,
  },
  totalPrice: {
    color: '#FFD166',
    fontWeight: 'bold',
    fontSize: 17,
  },
  button: {
    backgroundColor: '#35D0BA',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    padding: 14,
    alignItems: 'center',
    marginTop: 15,
  },
  disabledButton: {
    opacity: 0.4,
  },
  buttonText: {
    color: '#172033',
    fontWeight: 'bold',
    fontSize: 15,
  },
});

export default CartSummary;
