
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  AppState,
} from 'react-native';
import NetInfo from '@react-native-community/netinfo';

export default function App() {
  const [appState, setAppState] = useState(
    AppState.currentState || 'active'
  );
  const [network, setNetwork] = useState({
    isConnected: null,
    type: 'unknown',
    isInternetReachable: null,
  });
  const [history, setHistory] = useState([]);

  const addEvent = (message) => {
    const event = {
      id: Date.now().toString() + Math.random(),
      message,
      time: new Date().toLocaleTimeString('vi-VN'),
      date: new Date().toLocaleDateString('vi-VN'),
    };

    setHistory((previous) => [event, ...previous].slice(0, 5));
  };

  useEffect(() => {
    // Theo dõi trạng thái ứng dụng
    const appSubscription = AppState.addEventListener(
      'change',
      (nextState) => {
        setAppState(nextState);

        if (nextState === 'active') {
          addEvent('Ứng dụng quay lại Foreground');
        } else if (
          nextState === 'background' ||
          nextState === 'inactive'
        ) {
          addEvent('Ứng dụng chuyển sang Background');
        }
      }
    );

    // Theo dõi trạng thái kết nối mạng
    const unsubscribeNetwork = NetInfo.addEventListener((state) => {
      setNetwork({
        isConnected: state.isConnected,
        type: state.type,
        isInternetReachable: state.isInternetReachable,
      });
    });

    // Ghi nhận trạng thái ban đầu
    addEvent('Ứng dụng được khởi chạy');

    // Hủy listener khi Component unmount
    return () => {
      appSubscription.remove();
      unsubscribeNetwork();
    };
  }, []);

  const hasConnection = network.isConnected === true;

  const appIsActive = appState === 'active';

  const appStatusText = appIsActive
    ? 'FOREGROUND'
    : 'BACKGROUND';

  const networkStatusText =
    network.isConnected === null
      ? 'ĐANG KIỂM TRA'
      : hasConnection
      ? 'ĐANG KẾT NỐI'
      : 'MẤT KẾT NỐI';

  const connectionType = network.type
    ? network.type.toUpperCase()
    : 'UNKNOWN';

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.header}>DEVICE STATE</Text>
        <Text style={styles.subtitle}>
          ỨNG DỤNG GIÁM SÁT TRẠNG THÁI THIẾT BỊ
        </Text>

        <View style={styles.divider} />

        {/* Trạng thái ứng dụng */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            01 / TRẠNG THÁI ỨNG DỤNG
          </Text>

          <View style={styles.statusRow}>
            <View
              style={[
                styles.indicator,
                {
                  backgroundColor: appIsActive
                    ? '#00E676'
                    : '#FF5252',
                },
              ]}
            />
            <Text
              style={[
                styles.statusText,
                {
                  color: appIsActive ? '#00E676' : '#FF5252',
                },
              ]}
            >
              {appStatusText}
            </Text>
          </View>

          <Text style={styles.description}>
            {appIsActive
              ? 'Ứng dụng đang hoạt động'
              : 'Ứng dụng không ở trạng thái hoạt động'}
          </Text>
        </View>

        {/* Trạng thái mạng */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            02 / KẾT NỐI MẠNG
          </Text>

          <View style={styles.statusRow}>
            <View
              style={[
                styles.indicator,
                {
                  backgroundColor:
                    network.isConnected === null
                      ? '#FFD700'
                      : hasConnection
                      ? '#00E676'
                      : '#FF5252',
                },
              ]}
            />
            <Text
              style={[
                styles.statusText,
                {
                  color:
                    network.isConnected === null
                      ? '#FFD700'
                      : hasConnection
                      ? '#00E676'
                      : '#FF5252',
                },
              ]}
            >
              {networkStatusText}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Loại kết nối</Text>
            <Text style={styles.infoValue}>
              {connectionType}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Internet</Text>
            <Text style={styles.infoValue}>
              {network.isInternetReachable === null
                ? 'Đang kiểm tra'
                : network.isInternetReachable
                ? 'Có thể truy cập'
                : 'Không thể truy cập'}
            </Text>
          </View>
        </View>

        {/* Lịch sử sự kiện */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            03 / LỊCH SỬ SỰ KIỆN
          </Text>

          <Text style={styles.description}>
            5 sự kiện gần nhất
          </Text>

          {history.length === 0 ? (
            <Text style={styles.emptyText}>
              Chưa có sự kiện
            </Text>
          ) : (
            history.map((event, index) => (
              <View key={event.id} style={styles.eventItem}>
                <View style={styles.eventNumber}>
                  <Text style={styles.numberText}>
                    {index + 1}
                  </Text>
                </View>

                <View style={styles.eventContent}>
                  <Text style={styles.eventMessage}>
                    {event.message}
                  </Text>
                  <Text style={styles.eventTime}>
                    {event.date} - {event.time}
                  </Text>
                </View>
              </View>
            ))
          )}
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            DEVICE MONITORING SYSTEM
          </Text>
          <Text style={styles.footerSub}>
            REACT NATIVE API • 2026
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#171717',
  },
  content: {
    padding: 20,
    paddingTop: 35,
    paddingBottom: 40,
  },
  header: {
    color: '#FFD700',
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 2,
    textAlign: 'center',
  },
  subtitle: {
    color: '#888888',
    fontSize: 10,
    textAlign: 'center',
    marginTop: 8,
    letterSpacing: 1,
  },
  divider: {
    height: 2,
    backgroundColor: '#FFD700',
    marginVertical: 24,
  },
  card: {
    backgroundColor: '#242424',
    borderWidth: 1,
    borderColor: '#444444',
    padding: 16,
    marginBottom: 16,
  },
  cardTitle: {
    color: '#FFD700',
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 18,
    letterSpacing: 1,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  indicator: {
    width: 12,
    height: 12,
    marginRight: 12,
  },
  statusText: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 1,
  },
  description: {
    color: '#999999',
    fontSize: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#3A3A3A',
    paddingTop: 12,
    marginTop: 12,
  },
  infoLabel: {
    color: '#AAAAAA',
    fontSize: 12,
  },
  infoValue: {
    color: '#FFD700',
    fontSize: 12,
    fontWeight: 'bold',
  },
  eventItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#3A3A3A',
    paddingVertical: 13,
  },
  eventNumber: {
    width: 28,
    height: 28,
    backgroundColor: '#3A3200',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  numberText: {
    color: '#FFD700',
    fontWeight: 'bold',
  },
  eventContent: {
    flex: 1,
  },
  eventMessage: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  eventTime: {
    color: '#888888',
    fontSize: 10,
    marginTop: 5,
  },
  emptyText: {
    color: '#888888',
    fontSize: 12,
    paddingVertical: 15,
  },
  footer: {
    alignItems: 'center',
    marginTop: 12,
  },
  footerText: {
    color: '#FFD700',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  footerSub: {
    color: '#666666',
    fontSize: 9,
    marginTop: 6,
  },
});
