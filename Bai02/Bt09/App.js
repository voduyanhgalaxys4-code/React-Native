
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ScrollView,
} from 'react-native';

import DeckCard from './components/DeckCard';
import Flashcard from './components/Flashcard';
import ProgressBar from './components/ProgressBar';
import StudyControls from './components/StudyControls';
import ResultSummary from './components/ResultSummary';

const DECKS = [
  {
    id: 1,
    title: 'English Basic',
    subtitle: 'Từ vựng cơ bản',
    icon: '📚',
    color: '#F6C85F',
    words: [
      { en: 'Apple', vi: 'Quả táo', phonetic: '/ˈæp.əl/' },
      { en: 'Book', vi: 'Quyển sách', phonetic: '/bʊk/' },
      { en: 'Cat', vi: 'Con mèo', phonetic: '/kæt/' },
      { en: 'Dog', vi: 'Con chó', phonetic: '/dɒɡ/' },
      { en: 'House', vi: 'Ngôi nhà', phonetic: '/haʊs/' },
      { en: 'Water', vi: 'Nước', phonetic: '/ˈwɔː.tər/' },
      { en: 'School', vi: 'Trường học', phonetic: '/skuːl/' },
      { en: 'Friend', vi: 'Bạn bè', phonetic: '/frend/' },
      { en: 'Family', vi: 'Gia đình', phonetic: '/ˈfæm.əl.i/' },
      { en: 'Beautiful', vi: 'Xinh đẹp', phonetic: '/ˈbjuː.tɪ.fəl/' },
    ],
  },
  {
    id: 2,
    title: 'Travel English',
    subtitle: 'Từ vựng du lịch',
    icon: '✈️',
    color: '#69D68A',
    words: [
      { en: 'Airport', vi: 'Sân bay', phonetic: '/ˈeə.pɔːt/' },
      { en: 'Hotel', vi: 'Khách sạn', phonetic: '/həʊˈtel/' },
      { en: 'Ticket', vi: 'Vé', phonetic: '/ˈtɪk.ɪt/' },
      { en: 'Passport', vi: 'Hộ chiếu', phonetic: '/ˈpɑːs.pɔːt/' },
      { en: 'Journey', vi: 'Hành trình', phonetic: '/ˈdʒɜː.ni/' },
      { en: 'Beach', vi: 'Bãi biển', phonetic: '/biːtʃ/' },
      { en: ' luggage', vi: 'Hành lý', phonetic: '/ˈlʌɡ.ɪdʒ/' },
      { en: 'Map', vi: 'Bản đồ', phonetic: '/mæp/' },
      { en: 'Restaurant', vi: 'Nhà hàng', phonetic: '/ˈres.tər.ɒnt/' },
      { en: 'Museum', vi: 'Bảo tàng', phonetic: '/mjuːˈziː.əm/' },
    ],
  },
  {
    id: 3,
    title: 'Technology',
    subtitle: 'Từ vựng công nghệ',
    icon: '💻',
    color: '#F58B9C',
    words: [
      { en: 'Computer', vi: 'Máy tính', phonetic: '/kəmˈpjuː.tər/' },
      { en: 'Keyboard', vi: 'Bàn phím', phonetic: '/ˈkiː.bɔːd/' },
      { en: 'Internet', vi: 'Mạng Internet', phonetic: '/ˈɪn.tə.net/' },
      { en: 'Software', vi: 'Phần mềm', phonetic: '/ˈsɒft.weər/' },
      { en: 'Hardware', vi: 'Phần cứng', phonetic: '/ˈhɑːd.weər/' },
      { en: 'Database', vi: 'Cơ sở dữ liệu', phonetic: '/ˈdeɪ.tə.beɪs/' },
      { en: 'Website', vi: 'Trang web', phonetic: '/ˈweb.saɪt/' },
      { en: 'Password', vi: 'Mật khẩu', phonetic: '/ˈpɑːs.wɜːd/' },
      { en: 'Download', vi: 'Tải xuống', phonetic: '/ˌdaʊnˈləʊd/' },
      { en: 'Program', vi: 'Chương trình', phonetic: '/ˈprəʊ.ɡræm/' },
    ],
  },
];

export default function App() {
  const [selectedDeck, setSelectedDeck] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [results, setResults] = useState({});
  const [finished, setFinished] = useState(false);

  const startDeck = (deck) => {
    setSelectedDeck(deck);
    setCurrentIndex(0);
    setResults({});
    setFinished(false);
  };

  const goBack = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const nextCard = () => {
    if (currentIndex < selectedDeck.words.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setFinished(true);
    }
  };

  const markCard = (status) => {
    setResults((prev) => ({
      ...prev,
      [currentIndex]: status,
    }));
  };

  const restartDeck = () => {
    setCurrentIndex(0);
    setResults({});
    setFinished(false);
  };

  const remembered = Object.values(results).filter(
    (item) => item === 'remembered'
  ).length;

  const review = Object.values(results).filter(
    (item) => item === 'review'
  ).length;

  const progress = selectedDeck
    ? currentIndex + 1
    : 0;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <Text style={styles.pixelTitle}>FLASHCARD</Text>
          <Text style={styles.subtitle}>★ PIXEL LEARNING GAME ★</Text>
        </View>

        {!selectedDeck ? (
          <View>
            <View style={styles.hero}>
              <Text style={styles.heroIcon}>👾</Text>
              <Text style={styles.heroText}>
                READY TO LEARN?
              </Text>
              <Text style={styles.heroSub}>
                Chọn bộ từ vựng của bạn!
              </Text>
            </View>

            <Text style={styles.sectionTitle}>
              ▣ CHỌN BỘ TỪ VỰNG
            </Text>

            {DECKS.map((deck) => (
              <DeckCard
                key={deck.id}
                deck={deck}
                onPress={() => startDeck(deck)}
              />
            ))}
          </View>
        ) : finished ? (
          <ResultSummary
            total={selectedDeck.words.length}
            remembered={remembered}
            review={review}
            onRestart={restartDeck}
            onHome={() => {
              setSelectedDeck(null);
              setFinished(false);
            }}
          />
        ) : (
          <View>
            <View style={styles.studyHeader}>
              <Text
                style={styles.backButton}
                onPress={() => setSelectedDeck(null)}
              >
                ◀ MENU
              </Text>
              <Text style={styles.deckName}>
                {selectedDeck.title}
              </Text>
            </View>

            <ProgressBar
              current={progress}
              total={selectedDeck.words.length}
            />

            <Text style={styles.instruction}>
              ✦ TAP THE CARD TO FLIP ✦
            </Text>

            <Flashcard
              key={selectedDeck.id + '-' + currentIndex}
              word={selectedDeck.words[currentIndex]}
            />

            <View style={styles.counter}>
              <Text style={styles.counterText}>
                CARD {currentIndex + 1} / {selectedDeck.words.length}
              </Text>
            </View>

            <StudyControls
              onBack={goBack}
              onNext={nextCard}
              onRemember={() => markCard('remembered')}
              onReview={() => markCard('review')}
              isFirst={currentIndex === 0}
              isLast={
                currentIndex === selectedDeck.words.length - 1
              }
              selected={results[currentIndex]}
            />
          </View>
        )}

        <Text style={styles.footer}>
          ★ MADE WITH PIXEL LOVE ★
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#5145D8',
  },
  scroll: {
    padding: 18,
    paddingBottom: 35,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 22,
  },
  pixelTitle: {
    fontSize: 32,
    fontWeight: '900',
    color: '#FFD86B',
    textShadowColor: '#21175E',
    textShadowOffset: { width: 3, height: 4 },
    textShadowRadius: 0,
    letterSpacing: 2,
  },
  subtitle: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 12,
    marginTop: 8,
    letterSpacing: 2,
  },
  hero: {
    backgroundColor: '#A9D9FF',
    borderWidth: 4,
    borderColor: '#25205F',
    padding: 22,
    alignItems: 'center',
    marginBottom: 24,
    elevation: 5,
  },
  heroIcon: {
    fontSize: 60,
  },
  heroText: {
    fontSize: 21,
    fontWeight: '900',
    color: '#30256D',
    marginTop: 10,
  },
  heroSub: {
    color: '#30256D',
    fontWeight: '700',
    marginTop: 6,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  studyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  backButton: {
    color: '#FFE18A',
    fontWeight: '900',
    fontSize: 13,
  },
  deckName: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 15,
  },
  instruction: {
    textAlign: 'center',
    color: '#FFE18A',
    fontWeight: '900',
    marginVertical: 16,
  },
  counter: {
    alignItems: 'center',
    marginVertical: 12,
  },
  counterText: {
    color: '#FFFFFF',
    fontWeight: '900',
    letterSpacing: 2,
  },
  footer: {
    textAlign: 'center',
    color: '#D9D3FF',
    fontSize: 11,
    fontWeight: '900',
    marginTop: 30,
  },
});
