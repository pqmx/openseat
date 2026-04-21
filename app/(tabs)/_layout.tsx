import { Tabs } from 'expo-router';
import { StyleSheet } from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';

function HomeIcon({ color }: { color: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 20 20" fill="none">
      <Path d="M3 9L10 3L17 9V16H3V9Z" stroke={color} strokeWidth={1.5} strokeLinejoin="round" />
    </Svg>
  );
}

function CreateIcon({ color }: { color: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 20 20" fill="none">
      <Circle cx={10} cy={10} r={7} stroke={color} strokeWidth={1.5} />
      <Path d="M10 7V13M7 10H13" stroke={color} strokeWidth={1.5} strokeLinecap="round" />
    </Svg>
  );
}

function YouIcon({ color }: { color: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 20 20" fill="none">
      <Circle cx={10} cy={7} r={3} stroke={color} strokeWidth={1.5} />
      <Path
        d="M4 17C4 13.7 6.7 11 10 11C13.3 11 16 13.7 16 17"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: '#2C2C2A',
        tabBarInactiveTintColor: '#888780',
        tabBarLabelStyle: styles.tabLabel,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'home',
          tabBarIcon: ({ color }) => <HomeIcon color={color} />,
        }}
      />
      <Tabs.Screen
        name="create"
        options={{
          title: 'create',
          tabBarIcon: ({ color }) => <CreateIcon color={color} />,
        }}
      />
      <Tabs.Screen
        name="you"
        options={{
          title: 'you',
          tabBarIcon: ({ color }) => <YouIcon color={color} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#FBFAF5',
    borderTopWidth: 0.5,
    borderTopColor: 'rgba(0,0,0,0.08)',
    paddingBottom: 16,
    height: 70,
  },
  tabLabel: {
    fontSize: 10,
    marginBottom: 2,
  },
});
