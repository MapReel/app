import React from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { colors } from '@/design/colors';
import { typography } from '@/design/typography';
import { radius } from '@/design/radius';
import { spacing } from '@/design/spacing';
import type { Trip } from '@/types';

interface TravelListModalProps {
  visible: boolean;
  trips: Trip[];
  onSelectTrip: (trip: Trip) => void;
  onCreateNewTrip: () => void;
  onClose: () => void;
  isSaving?: boolean;
}

function formatDateRange(start: string, end: string): string {
  const s = start.replace(/-/g, '.');
  const e = end.replace(/-/g, '.');
  return `${s} - ${e}`;
}

export function TravelListModal({
  visible,
  trips,
  onSelectTrip,
  onCreateNewTrip,
  onClose,
  isSaving = false,
}: TravelListModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={isSaving ? undefined : onClose}
    >
      <Pressable style={styles.overlay} onPress={isSaving ? undefined : onClose}>
        <Pressable style={styles.card} onPress={() => {}}>
          <Text style={styles.title}>어느 여행에 추가할까요?</Text>

          <FlatList
            data={trips}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <Pressable
                style={[styles.tripItem, isSaving && styles.tripItemDisabled]}
                onPress={() => onSelectTrip(item)}
                disabled={isSaving}
              >
                <Text style={styles.tripTitle} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={styles.tripDate}>
                  {formatDateRange(item.startDate, item.endDate)}
                </Text>
              </Pressable>
            )}
            showsVerticalScrollIndicator={false}
            style={styles.list}
          />

          {isSaving ? (
            <View style={styles.savingContainer}>
              <ActivityIndicator size="small" color={colors.green[500]} />
              <Text style={styles.savingText}>저장 중...</Text>
            </View>
          ) : (
            <Pressable onPress={onCreateNewTrip} style={styles.createLink}>
              <Text style={styles.createLinkText}>새 여행 만들기</Text>
            </Pressable>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  card: {
    backgroundColor: colors.grayGreen[50],
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.base,
    paddingVertical: 60,
  },
  title: {
    ...typography.bodyLargeBold,
    color: colors.grayGreen[900],
    marginBottom: 20,
  },
  list: {
    maxHeight: 300,
  },
  tripItem: {
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.grayGreen[400],
    gap: 10,
  },
  tripTitle: {
    ...typography.bodyMediumBold,
    color: colors.grayGreen[700],
  },
  tripDate: {
    ...typography.bodySmall,
    color: colors.grayGreen[500],
  },
  createLink: {
    marginTop: 20,
  },
  createLinkText: {
    ...typography.bodySmallBold,
    color: colors.green[500],
    textDecorationLine: 'underline',
  },
  tripItemDisabled: {
    opacity: 0.4,
  },
  savingContainer: {
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  savingText: {
    ...typography.bodySmall,
    color: colors.grayGreen[500],
  },
});
