import React, { useState, useEffect } from 'react';
import { View, Image, StyleSheet } from 'react-native';
import { Tabs } from 'expo-router';
import Constants from 'expo-constants';

const IS_DEV_BUILD = Constants.expoConfig?.extra?.isDev === true;
import { TAB_ICONS } from '../src/constants/sprites';
import { useAppInit } from '../src/hooks/useAppInit';
import { WelcomeBack } from '../src/components/ui/WelcomeBack';
import { Onboarding } from '../src/components/ui/Onboarding';
import { SeasonChangeModal } from '../src/components/ui/SeasonChangeModal';
import { FocusFarmSplash } from '../src/components/ui/FocusFarmSplash';
import { usePlayerStore } from '../src/store/playerStore';
import { useCatalogStore } from '../src/store/catalogStore';
import { useFarmStore } from '../src/store/farmStore';

export default function RootLayout() {
  const { coinsEarned, animalItems, ready } = useAppInit();
  const [welcomeDismissed, setWelcomeDismissed] = useState(false);
  const hasSeenOnboarding = usePlayerStore(s => s.hasSeenOnboarding);
  const unlockAll   = usePlayerStore(s => s.unlockAll);
  const discoverAll = useCatalogStore(s => s.discoverAll);

  useEffect(() => {
    if (IS_DEV_BUILD) {
      unlockAll();
      discoverAll();
    }
  }, []);
  const [onboardingDone, setOnboardingDone] = useState(false);
  const pendingSeasonChange = useFarmStore(s => s.pendingSeasonChange);
  const acknowledgeSeasonChange = useFarmStore(s => s.acknowledgeSeasonChange);

  if (!ready) {
    return <FocusFarmSplash />;
  }

  return (
    <>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: styles.tabBar,
          tabBarActiveTintColor: '#f5d76e',
          tabBarInactiveTintColor: '#5a8a3a',
          tabBarLabelStyle: { fontFamily: 'monospace', fontSize: 11 },
        }}
      >
        <Tabs.Screen
          name="(tabs)/farm"
          options={{ title: 'Granja', tabBarIcon: ({ focused }) => <TabIcon sprite={TAB_ICONS.farm} focused={focused} /> }}
        />
        <Tabs.Screen
          name="(tabs)/mine"
          options={{ title: 'Mina', tabBarIcon: ({ focused }) => <TabIcon sprite={TAB_ICONS.mine} focused={focused} /> }}
        />
        <Tabs.Screen
          name="(tabs)/forest"
          options={{ title: 'Bosque', tabBarIcon: ({ focused }) => <TabIcon sprite={TAB_ICONS.forest} focused={focused} /> }}
        />
        <Tabs.Screen
          name="(tabs)/river"
          options={{ title: 'Rio', tabBarIcon: ({ focused }) => <TabIcon sprite={TAB_ICONS.river} focused={focused} /> }}
        />
        <Tabs.Screen
          name="(tabs)/sea"
          options={{ title: 'Mar', tabBarIcon: ({ focused }) => <TabIcon sprite={TAB_ICONS.sea} focused={focused} /> }}
        />
        <Tabs.Screen
          name="(tabs)/shop"
          options={{ title: 'Tienda', tabBarIcon: ({ focused }) => <TabIcon sprite={TAB_ICONS.shop} focused={focused} /> }}
        />
        <Tabs.Screen
          name="(tabs)/profile"
          options={{ title: 'Perfil', tabBarIcon: ({ focused }) => <TabIcon sprite={TAB_ICONS.profile} focused={focused} /> }}
        />
        <Tabs.Screen
          name="(tabs)/guide"
          options={{ title: 'Guia', tabBarIcon: ({ focused }) => <TabIcon sprite={TAB_ICONS.guide} focused={focused} /> }}
        />
        <Tabs.Screen
          name="(tabs)/sandbox"
          options={{ title: 'Debug', href: IS_DEV_BUILD ? undefined : null, tabBarIcon: ({ focused }) => <TabIcon sprite={TAB_ICONS.debug} focused={focused} /> }}
        />
        <Tabs.Screen name="index" options={{ href: null }} />
        <Tabs.Screen
          name="(tabs)/greenhouse"
          options={{ href: null }}
        />
      </Tabs>

      {!hasSeenOnboarding && !onboardingDone && (
        <Onboarding onDone={() => setOnboardingDone(true)} />
      )}

      {ready && pendingSeasonChange && hasSeenOnboarding && !onboardingDone && (
        <SeasonChangeModal
          from={pendingSeasonChange.from}
          to={pendingSeasonChange.to}
          year={pendingSeasonChange.year}
          witheredCropNames={pendingSeasonChange.witheredCropNames}
          onAcknowledge={acknowledgeSeasonChange}
        />
      )}

      {hasSeenOnboarding && !welcomeDismissed && !pendingSeasonChange && (
        <WelcomeBack
          coinsEarned={coinsEarned}
          animalItems={animalItems}
          onDismiss={() => setWelcomeDismissed(true)}
        />
      )}
    </>
  );
}

function TabIcon({ sprite, focused }: { sprite: any; focused: boolean }) {
  return (
    <Image
      source={sprite}
      style={{ width: 26, height: 26, opacity: focused ? 1 : 0.4 }}
      resizeMode="contain"
    />
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#1e3d0f',
    borderTopColor: '#2d5a1b',
    borderTopWidth: 1,
  },
});
