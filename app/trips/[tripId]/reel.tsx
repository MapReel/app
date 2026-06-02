import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '@/components/ui/Header';
import { Button } from '@/components/ui/Button';
import { GrabBar } from '@/components/ui/GrabBar';
import { colors } from '@/design/colors';
import { typography } from '@/design/typography';
import { spacing } from '@/design/spacing';
import { radius } from '@/design/radius';

export default function ReelScreen() {
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Header
        left={
          <Pressable onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
          </Pressable>
        }
      />

      {/* Trip info */}
      <View style={styles.tripInfo}>
        <Ionicons name="chevron-back" size={12} color={colors.textPrimary} />
        <View style={styles.tripMeta}>
          <Text style={styles.tripTitle}>여행 제목</Text>
          <Text style={styles.tripDate}>2026.01.01 - 2026.04.30</Text>
        </View>
      </View>

      {/* Video preview placeholder */}
      <View style={styles.previewContainer}>
        <View style={styles.previewPlaceholder}>
          <Text style={styles.previewText}>결과 영상 미리보기</Text>
        </View>
      </View>

      {/* Timeline modal */}
      <View style={styles.modal}>
        <GrabBar />
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>타임라인</Text>
          <Text style={styles.modalDescription}>
            병합할 비디오를 선택하세요. 비디오를 드래그하여 순서를 바꿀 수 있어요.
          </Text>
          <View style={styles.thumbnailGrid}>
            {/* Thumbnails will be rendered here */}
          </View>
        </View>
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <Button title="릴 생성" onPress={() => {}} />
        <Button title="저장" variant="secondary" onPress={() => {}} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  tripInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.base,
    gap: spacing.lg,
  },
  tripMeta: {
    gap: 4,
  },
  tripTitle: {
    ...typography.headingLarge,
    color: colors.textPrimary,
  },
  tripDate: {
    ...typography.bodyMedium,
    color: colors.textTertiary,
  },
  previewContainer: {
    paddingHorizontal: spacing.base,
    paddingTop: spacing.base,
  },
  previewPlaceholder: {
    height: 200,
    backgroundColor: colors.grayGreen[100],
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewText: {
    ...typography.bodyMedium,
    color: colors.textTertiary,
  },
  modal: {
    flex: 1,
    marginTop: spacing.base,
  },
  modalContent: {
    paddingHorizontal: spacing.base,
    gap: spacing.sm,
  },
  modalTitle: {
    ...typography.headingLarge,
    color: colors.textPrimary,
  },
  modalDescription: {
    ...typography.bodyMedium,
    color: colors.textTertiary,
    lineHeight: 22,
  },
  thumbnailGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  actions: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
});
