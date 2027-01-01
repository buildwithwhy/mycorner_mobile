import type { NavigatorScreenParams } from '@react-navigation/native';
import type { Neighborhood } from '../data/neighborhoods';

export type RootStackParamList = {
  Main: NavigatorScreenParams<TabParamList> | undefined;
  Detail: { neighborhood: Neighborhood };
  /** itineraryId opens a saved itinerary for viewing or editing. */
  Explore: { neighborhood: Neighborhood; itineraryId?: string };
  Destinations: undefined;
  Login: undefined;
  SignUp: undefined;
  Paywall: { source?: string; feature?: string };
  Preferences: undefined;
  Matcher: undefined;
};

export type TabParamList = {
  Home: undefined;
  Map: undefined;
  MyPlaces: undefined;
  Compare: undefined;
  Profile: undefined;
};
