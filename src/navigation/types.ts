import { NavigatorScreenParams } from '@react-navigation/native';

export type RootStackParamList = {
  Tabs: NavigatorScreenParams<TabParamList> | undefined;
  TitleDetails: { id: string };
  AskAI: undefined;
};

export type TabParamList = {
  Discover: undefined;
  Search: undefined;
  Calendar: undefined;
  Profile: undefined;
};
