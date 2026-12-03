
import React from 'react';
import { View, Text, ScrollView } from 'react-native';

import Header from './components/Header';
import StatCard from './components/StatCard';
import CourseCard from './components/CourseCard';
import BottomMenu from './components/BottomMenu';

export default function App() {
  return (
    <View style={{ flex: 1, padding: 20 }}>
      <ScrollView>
        <Header />

        <Text>Thống kê khóa học</Text>

        <View style={{ flexDirection: 'row' }}>
          <StatCard title="Tổng khóa học" value="4" />
          <StatCard title="Đang học" value="2" />
        </View>

        <Text>Môn học của tôi</Text>

        <CourseCard name="React Native" />
        <CourseCard name="Node.js" />
        <CourseCard name="MongoDB" />
        <CourseCard name="JavaScript" />
      </ScrollView>

      <BottomMenu />
    </View>
  );
}
