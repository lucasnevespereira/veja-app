import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { colors } from '../theme/colors';
import { AskAIScreen } from '../features/ask-ai/AskAIScreen';
import { TitleDetailsScreen } from '../features/title/TitleDetailsScreen';
import { BottomTabs } from './BottomTabs';
import { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

const theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: colors.background,
    card: colors.background,
    text: colors.text,
    border: colors.border,
    primary: colors.violet,
  },
};

export function AppNavigator() {
  return (
    <NavigationContainer theme={theme}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Tabs" component={BottomTabs} />
        <Stack.Screen name="TitleDetails" component={TitleDetailsScreen} />
        <Stack.Screen name="AskAI" component={AskAIScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
