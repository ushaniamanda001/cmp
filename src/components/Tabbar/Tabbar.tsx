import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from '@components/Icon';
import { colors, fontFamily, radii } from '@constants/theme';

const TAB_META: Record<string, { label: string; ico: string }> = {
  Home: { label: 'Home', ico: 'home' },
  Catalog: { label: 'Browse', ico: 'compass' },
  MyCourses: { label: 'Learning', ico: 'book-open' },
  Notifications: { label: 'Inbox', ico: 'bell' },
  Profile: { label: 'Profile', ico: 'user' },
};

type TabbarProps = BottomTabBarProps & {
  badges?: Record<string, number>;
};

const Tabbar = ({ state, navigation, badges = {} }: TabbarProps): JSX.Element => {
  return (
    <SafeAreaView edges={['bottom']} style={styles.safe}>
      <View style={styles.bar}>
        {state.routes.map((route, index) => {
          const meta = TAB_META[route.name] ?? { label: route.name, ico: 'circle' };
          const isActive = state.index === index;
          const badge = badges[route.name];

          const onPress = () => {
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!isActive && !event.defaultPrevented) navigation.navigate(route.name as never);
          };

          return (
            <Pressable key={route.key} onPress={onPress} style={styles.tab}>
              <View style={[styles.pill, isActive && styles.pillActive]}>
                <Icon name={meta.ico} size={18} color={isActive ? colors.primary : colors.muted} />
                {badge ? (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{badge}</Text>
                  </View>
                ) : null}
              </View>
              <Text style={[styles.label, { color: isActive ? colors.primary : colors.muted }]}>
                {meta.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.stroke,
  },
  bar: {
    height: 72,
    flexDirection: 'row',
    paddingTop: 6,
    paddingBottom: 4,
    paddingHorizontal: 4,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  pill: {
    width: 56,
    height: 28,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  pillActive: {
    backgroundColor: colors.accent,
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: 6,
    minWidth: 16,
    height: 16,
    paddingHorizontal: 4,
    borderRadius: radii.full,
    backgroundColor: colors.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontFamily: fontFamily.body,
    color: colors.white,
    fontSize: 10,
    fontWeight: '700',
  },
  label: {
    fontFamily: fontFamily.body,
    fontSize: 10.5,
    fontWeight: '600',
  },
});

export default Tabbar;
