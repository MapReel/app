import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/design/colors';
import { fontFamily } from '@/design/typography';

type TabDef = {
  key: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconSize: number;
};

const TAB_DEFS: TabDef[] = [
  { key: 'index', label: '지도', icon: 'map-outline', iconSize: 24 },
  { key: 'camera', label: '촬영', icon: 'camera-outline', iconSize: 24 },
  { key: 'settings', label: '설정', icon: 'settings-outline', iconSize: 27 },
];

function CustomTabBar({ state, navigation }: any) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.tabBar,
        { paddingBottom: Math.max(insets.bottom, 16) },
      ]}
    >
      {TAB_DEFS.map((tab, index) => {
        const isActive = state.index === index;
        const isMiddle = index === 1;

        return (
          <Pressable
            key={tab.key}
            style={[styles.tab, isMiddle && styles.tabMiddle]}
            onPress={() => {
              const route = state.routes[index];
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });
              if (!event.defaultPrevented) {
                navigation.navigate(route.name);
              }
            }}
          >
            <Ionicons
              name={tab.icon}
              size={tab.iconSize}
              color={isActive ? colors.green[500] : colors.grayGreen[600]}
            />
            <Text
              style={[
                styles.tabLabel,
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

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="camera" />
      <Tabs.Screen name="settings" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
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
  tabLabel: {
    fontSize: 12,
    letterSpacing: -0.96,
    lineHeight: 19.2,
  },
});
