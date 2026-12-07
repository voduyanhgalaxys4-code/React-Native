
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';

const ProductDetail = ({ product, onAddToCart, onBack }) => {
  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={onBack} style={styles.backButton}>
        <Text style={styles.backText}>◀ BACK</Text>
      </TouchableOpacity>

      <View style={styles.imageBox}>
        <Text style={styles.emoji}>{product.emoji}</Text>
      </View>

      <Text style={styles.name}>{product.name}</Text>

      <Text style={styles.price}>
        {product.price.toLocaleString('vi-VN')}đ
      </Text>

      <Text style={styles.description}>
        {product.description}
      </Text>

      <TouchableOpacity
        style={styles.addButton}
        onPress={onAddToCart}
      >
        <Text style={styles.addText}>+ ADD TO CART</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#172033',
    padding: 20,
    alignItems: 'center',
  },
  backButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#26344D',
    borderWidth: 2,
    borderColor: '#35D0BA',
    padding: 10,
    marginBottom: 25,
  },
  backText: {
    color: '#35D0BA',
    fontWeight: 'bold',
  },
  imageBox: {
    width: '100%',
    height: 220,
    backgroundColor: '#26344D',
    borderWidth: 3,
    borderColor: '#35D0BA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emoji: {
    fontSize: 100,
  },
  name: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 25,
    textAlign: 'center',
  },
  price: {
    color: '#FFD166',
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 15,
  },
  description: {
    color: '#FFFFFF',
    fontSize: 15,
    textAlign: 'center',
    marginTop: 20,
    lineHeight: 25,
  },
  addButton: {
    backgroundColor: '#35D0BA',
    borderWidth: 3,
    borderColor: '#FFD166',
    padding: 16,
    marginTop: 35,
    width: '100%',
    alignItems: 'center',
  },
  addText: {
    color: '#172033',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default ProductDetail;
