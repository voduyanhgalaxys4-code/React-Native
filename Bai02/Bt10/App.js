
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ScrollView,
  TouchableOpacity,
} from 'react-native';

import { Provider, useDispatch, useSelector } from 'react-redux';

import store from './redux/store';
import products from './data/products';

import {
  addToCart,
  increaseQuantity,
  decreaseQuantity,
  removeFromCart,
  clearCart,
} from './redux/cartSlice';

import ProductCard from './components/ProductCard';
import ProductDetail from './components/ProductDetail';
import CartItem from './components/CartItem';
import CartBadge from './components/CartBadge';
import CartSummary from './components/CartSummary';

function ShoppingApp() {
  const dispatch = useDispatch();
  const cartItems = useSelector(state => state.cart.items);

  const [screen, setScreen] = useState('home');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [lastOrder, setLastOrder] = useState(null);

  const totalQuantity = cartItems.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const totalPrice = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const openDetail = product => {
    setSelectedProduct(product);
    setScreen('detail');
  };

  const addProduct = () => {
    dispatch(addToCart(selectedProduct));
    setScreen('cart');
  };

  const checkout = () => {
    setLastOrder({
      quantity: totalQuantity,
      total: totalPrice,
    });
    setScreen('checkout');
  };

  const confirmOrder = () => {
    dispatch(clearCart());
    setScreen('success');
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity onPress={() => setScreen('home')}>
        <Text style={styles.logo}>SHOP PIXEL</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.cartButton}
        onPress={() => setScreen('cart')}
      >
        <CartBadge count={totalQuantity} />
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      {renderHeader()}

      {screen === 'home' && (
        <View style={styles.content}>
          <Text style={styles.title}>PIXEL STORE</Text>
          <Text style={styles.subtitle}>
            CHOOSE YOUR FAVORITE ITEM!
          </Text>

          <FlatList
            data={products}
            keyExtractor={item => item.id}
            numColumns={2}
            contentContainerStyle={styles.productList}
            renderItem={({ item }) => (
              <ProductCard
                product={item}
                onPress={() => openDetail(item)}
              />
            )}
          />
        </View>
      )}

      {screen === 'detail' && selectedProduct && (
        <ProductDetail
          product={selectedProduct}
          onBack={() => setScreen('home')}
          onAddToCart={addProduct}
        />
      )}

      {screen === 'cart' && (
        <View style={styles.content}>
          <Text style={styles.title}>MY CART</Text>

          {cartItems.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyEmoji}>🛒</Text>
              <Text style={styles.emptyText}>
                YOUR CART IS EMPTY!
              </Text>
              <TouchableOpacity
                style={styles.shopButton}
                onPress={() => setScreen('home')}
              >
                <Text style={styles.shopText}>GO SHOPPING</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <ScrollView style={styles.cartList}>
                {cartItems.map(item => (
                  <CartItem
                    key={item.id}
                    item={item}
                    onIncrease={() =>
                      dispatch(increaseQuantity(item.id))
                    }
                    onDecrease={() =>
                      dispatch(decreaseQuantity(item.id))
                    }
                    onRemove={() =>
                      dispatch(removeFromCart(item.id))
                    }
                  />
                ))}
              </ScrollView>

              <CartSummary
                totalQuantity={totalQuantity}
                totalPrice={totalPrice}
                onCheckout={checkout}
              />
            </>
          )}
        </View>
      )}

      {screen === 'checkout' && (
        <View style={styles.centerScreen}>
          <Text style={styles.title}>CHECKOUT</Text>
          <Text style={styles.checkoutEmoji}>📦</Text>

          <Text style={styles.checkoutText}>
            ORDER INFORMATION
          </Text>

          <Text style={styles.checkoutText}>
            Total items: {lastOrder?.quantity || 0}
          </Text>

          <Text style={styles.orderPrice}>
            {(
              lastOrder?.total || 0
            ).toLocaleString('vi-VN')}đ
          </Text>

          <TouchableOpacity
            style={styles.confirmButton}
            onPress={confirmOrder}
          >
            <Text style={styles.confirmText}>
              CONFIRM ORDER ✓
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setScreen('cart')}
          >
            <Text style={styles.backText}>◀ BACK TO CART</Text>
          </TouchableOpacity>
        </View>
      )}

      {screen === 'success' && (
        <View style={styles.centerScreen}>
          <Text style={styles.successEmoji}>🎉</Text>

          <Text style={styles.successTitle}>
            ORDER SUCCESS!
          </Text>

          <Text style={styles.successText}>
            THANK YOU FOR SHOPPING!
          </Text>

          <Text style={styles.checkoutText}>
            Total items: {lastOrder?.quantity || 0}
          </Text>

          <Text style={styles.orderPrice}>
            {(lastOrder?.total || 0).toLocaleString('vi-VN')}đ
          </Text>

          <TouchableOpacity
            style={styles.confirmButton}
            onPress={() => setScreen('home')}
          >
            <Text style={styles.confirmText}>
              CONTINUE SHOPPING
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <ShoppingApp />
    </Provider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#172033',
    paddingTop: 35,
  },
  header: {
    height: 65,
    backgroundColor: '#26344D',
    borderBottomWidth: 3,
    borderColor: '#35D0BA',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
  },
  logo: {
    color: '#FFD166',
    fontSize: 20,
    fontWeight: 'bold',
  },
  cartButton: {
    backgroundColor: '#172033',
    borderWidth: 2,
    borderColor: '#FFD166',
  },
  content: {
    flex: 1,
    padding: 12,
  },
  title: {
    color: '#FFD166',
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 15,
    marginBottom: 8,
  },
  subtitle: {
    color: '#35D0BA',
    fontSize: 11,
    textAlign: 'center',
    marginBottom: 12,
  },
  productList: {
    paddingBottom: 20,
  },
  cartList: {
    flex: 1,
  },
  emptyBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyEmoji: {
    fontSize: 65,
  },
  emptyText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginVertical: 20,
  },
  shopButton: {
    backgroundColor: '#35D0BA',
    padding: 15,
    borderWidth: 2,
    borderColor: '#FFD166',
  },
  shopText: {
    color: '#172033',
    fontWeight: 'bold',
  },
  centerScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  checkoutEmoji: {
    fontSize: 75,
    marginVertical: 20,
  },
  checkoutText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginVertical: 10,
  },
  orderPrice: {
    color: '#FFD166',
    fontSize: 24,
    fontWeight: 'bold',
    marginVertical: 15,
  },
  confirmButton: {
    backgroundColor: '#35D0BA',
    borderWidth: 3,
    borderColor: '#FFD166',
    padding: 16,
    marginVertical: 20,
  },
  confirmText: {
    color: '#172033',
    fontWeight: 'bold',
    fontSize: 15,
  },
  backText: {
    color: '#35D0BA',
    fontWeight: 'bold',
    marginTop: 10,
  },
  successEmoji: {
    fontSize: 85,
  },
  successTitle: {
    color: '#35D0BA',
    fontSize: 25,
    fontWeight: 'bold',
    marginVertical: 20,
  },
  successText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginBottom: 15,
  },
});
