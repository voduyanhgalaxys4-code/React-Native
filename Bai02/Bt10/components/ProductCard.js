
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';

const ProductCard = ({ product, onPress }) => {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={styles.imageBox}>
        <Text style={styles.emoji}>{product.emoji}</Text>
      </View>

      <Text style={styles.name}>{product.name}</Text>

      <Text style={styles.price}>
        {product.price.toLocaleString('vi-VN')}đ
      </Text>

      <Text style={styles.detail}>VIEW ITEM ▶</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#26344D',
    borderWidth: 3,
    borderColor: '#35D0BA',
    padding: 10,
    margin: 7,
    width: '45%',
    alignItems: 'center',
  },
  imageBox: {
    backgroundColor: '#172033',
    width: '100%',
    height: 105,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  emoji: {
    fontSize: 48,
  },
  name: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
    textAlign: 'center',
    minHeight: 35,
  },
  price: {
    color: '#FFD166',
    fontWeight: 'bold',
    fontSize: 13,
    marginVertical: 7,
  },
  detail: {
    backgroundColor: '#35D0BA',
    color: '#172033',
    fontSize: 10,
    fontWeight: 'bold',
    padding: 7,
  },
});

export default ProductCard;
