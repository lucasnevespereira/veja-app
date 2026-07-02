import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StyleSheet } from 'react-native';
import { CalendarScreen } from '../screens/CalendarScreen';
import { DiscoverScreen } from '../screens/DiscoverScreen';
import { MyListScreen } from '../screens/MyListScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { SearchScreen } from '../screens/SearchScreen';
import { colors } from '../theme/colors';
import { TabParamList } from './types';

const Tab = createBottomTabNavigator<TabParamList>();

const icons: Record<keyof TabParamList, keyof typeof Ionicons.glyphMap> = {
  MyList: 'albums',
  Search: 'search',
  Discover: 'sparkles',
  Calendar: 'calendar',
  Profile: 'person-circle',
};

export function BottomTabs() {
  return (
    <Tab.Navigator
      initialRouteName="MyList"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: true,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.label,
        tabBarActiveTintColor: colors.text,
        tabBarInactiveTintColor: colors.faint,
        tabBarIcon: ({ color, size }) => <Ionicons name={icons[route.name]} color={color} size={size} />,
      })}
    >
      <Tab.Screen name="MyList" component={MyListScreen} options={{ title: 'My List' }} />
      <Tab.Screen name="Search" component={SearchScreen} />
      <Tab.Screen name="Discover" component={DiscoverScreen} />
      <Tab.Screen name="Calendar" component={CalendarScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 18,
    height: 68,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'rgba(20, 20, 30, 0.96)',
    paddingBottom: 10,
    paddingTop: 8,
  },
  label: {
    fontSize: 11,
    fontWeight: '800',
  },
});
