import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { colors } from '@/design/colors';
import { typography } from '@/design/typography';
import { spacing } from '@/design/spacing';

export default function CameraTabScreen() {
  const { placeName, placeAddress } = useLocalSearchParams<{
    placeId?: string;
    placeName?: string;
    placeAddress?: string;
    lat?: string;
    lng?: string;
  }>();

  return (
    <View style={styles.container}>
      {placeName ? (
        <>
          <Text style={styles.text}>📍 {placeName}</Text>
          {placeAddress && (
            <Text style={styles.subtext}>{placeAddress}</Text>
          )}
          <View style={styles.cameraPlaceholder}>
            <Text style={styles.placeholderText}>
              카메라 화면이 여기에 표시됩니다
            </Text>
            <Text style={styles.subtext}>
              3초 영상 촬영 기능은 추후 구현 예정입니다
            </Text>
          </View>
        </>
      ) : (
        <>
          <Text style={styles.text}>촬영</Text>
          <Text style={styles.subtext}>
            지도에서 장소를 선택한 후 촬영하기를 눌러주세요
          </Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
  },
  text: {
    ...typography.headingMedium,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  subtext: {
    ...typography.bodyMedium,
    color: colors.textTertiary,
    textAlign: 'center',
  },
  cameraPlaceholder: {
    marginTop: spacing.xl,
    width: '100%',
    aspectRatio: 3 / 4,
    backgroundColor: colors.grayGreen[800],
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  placeholderText: {
    ...typography.bodyLarge,
    color: colors.white,
  },
});
