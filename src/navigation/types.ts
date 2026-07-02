import { NavigatorScreenParams } from '@react-navigation/native';

export type RootStackParamList = {
  Tabs: NavigatorScreenParams<TabParamList> | undefined;
  TitleDetails: { id: string };
};

export type TabParamList = {
  MyList: undefined;
  Search: undefined;
  Discover: undefined;
  Calendar: undefined;
  Profile: undefined;
};
