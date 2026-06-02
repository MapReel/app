import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/design/colors';
import { fontFamily } from '@/design/typography';

type TabName = 'map' | 'camera' | 'settings';

interface NavBarProps {
  activeTab: TabName;
  onTabPress: (tab: TabName) => void;
}

const tabs: { name: TabName; label: string; icon: keyof typeof Ionicons.glyphMap; iconSize: number }[] = [
  { name: 'map', label: '지도', icon: 'map-outline', iconSize: 24 },
  { name: 'camera', label: '촬영', icon: 'camera-outline', iconSize: 24 },
  { name: 'settings', label: '설정', icon: 'settings-outline', iconSize: 27 },
];

export function NavBar({ activeTab, onTabPress }: NavBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingBottom: Math.max(insets.bottom, 16) }]}>
      {tabs.map((tab, index) => {
        const isActive = activeTab === tab.name;
        const isMiddle = index === 1;

        return (
          <Pressable
            key={tab.name}
            style={[styles.tab, isMiddle && styles.tabMiddle]}
            onPress={() => onTabPress(tab.name)}
          >
            <Ionicons
              name={tab.icon}
              size={tab.iconSize}
              color={isActive ? colors.green[500] : colors.grayGreen[600]}
            />
            <Text
              style={[
                styles.label,
                {
                  fontFamily: isActive ? fontFamily.bold : fontFamily.regular,
                  color: isActive ? colors.green[500] : colors.grayGreen[600],
                },
              ]}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.grayGreen[50],
    borderWidth: 1,
    borderColor: colors.grayGreen[500],
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    paddingTop: 16,
    paddingHorizontal: 20,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    gap: 5,
  },
  tabMiddle: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderLeftColor: colors.grayGreen[200],
    borderRightColor: colors.grayGreen[200],
  },
  label: {
    fontSize: 12,
    letterSpacing: -0.96,
    lineHeight: 19.2,
  },
});
