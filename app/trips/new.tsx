import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '@/components/ui/Header';
import { InputField } from '@/components/ui/InputField';
import { Button } from '@/components/ui/Button';
import { colors } from '@/design/colors';
import { typography } from '@/design/typography';
import { spacing } from '@/design/spacing';
import { createTrip } from '@/lib/api/trips';

export default function NewTripScreen() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCreate = async () => {
    if (!title.trim() || !startDate || !endDate) return;

    setIsSubmitting(true);
    try {
      await createTrip({
        title: title.trim(),
        startDate,
        endDate,
      });
      router.back();
    } catch (e: any) {
      const msg = e?.message ?? '여행 생성에 실패했습니다';
      Alert.alert('오류', msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <Header
        title="새 여행"
        left={
          <Pressable onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
          </Pressable>
        }
        right={null}
      />
      <View style={styles.content}>
        <Text style={styles.heading}>새 여행 만들기</Text>
        <View style={styles.fields}>
          <InputField
            label="여행 이름"
            placeholder="여행 이름을 입력하세요"
            value={title}
            onChangeText={setTitle}
          />
          <InputField
            label="시작일"
            placeholder="YYYY-MM-DD"
            value={startDate}
            onChangeText={setStartDate}
            type="duration"
          />
          <InputField
            label="종료일"
            placeholder="YYYY-MM-DD"
            value={endDate}
            onChangeText={setEndDate}
            type="duration"
          />
        </View>
        <Button
          title="만들기"
          onPress={handleCreate}
          disabled={!title.trim() || !startDate || !endDate}
          loading={isSubmitting}
        />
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
    gap: spacing.xl,
  },
  heading: {
    ...typography.headingLarge,
    color: colors.textPrimary,
  },
  fields: {
    gap: spacing.lg,
  },
});
