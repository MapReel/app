import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '@/components/ui/Header';
import { InputField } from '@/components/ui/InputField';
import { Button } from '@/components/ui/Button';
import { colors } from '@/design/colors';
import { spacing } from '@/design/spacing';

export default function EditTripScreen() {
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  return (
    <View style={styles.container}>
      <Header
        title="여행 수정"
        left={
          <Pressable onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
          </Pressable>
        }
      />
      <View style={styles.content}>
        <InputField
          label="여행 이름"
          value={title}
          onChangeText={setTitle}
        />
        <InputField
          label="시작일"
          value={startDate}
          onChangeText={setStartDate}
          type="duration"
        />
        <InputField
          label="종료일"
          value={endDate}
          onChangeText={setEndDate}
          type="duration"
        />
        <Button title="저장" onPress={() => router.back()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: spacing.base,
    paddingTop: spacing.xl,
    gap: spacing.lg,
  },
});
