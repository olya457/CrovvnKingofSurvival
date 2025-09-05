
import React from 'react';
import { StatusBar } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationContainer } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ProfileProvider, useProfile } from './src/context/ProfileContext';

import LoaderScreen from './src/screens/LoaderScreen';
import OnboardingScreen from './src/screens/OnboardingScreen';
import HomeScreen from './src/screens/HomeScreen';
import MenuScreen from './src/screens/MenuScreen';
import ExercisesScreen from './src/screens/ExercisesScreen';
import ArticlesScreen from './src/screens/ArticlesScreen';
import ArticleScreen from './src/screens/Article';         
import HintsScreen from './src/screens/HintsScreen';
import QuizAnswerScreen from './src/screens/QuizAnswerScreen';

export type RootStackParamList = {
  Loader: undefined;
  Onboarding: undefined;
  Home: undefined;
  Menu: undefined;
  Exercises: undefined;
  Articles: undefined;
  Article: { id: string };   
  Hints: undefined;
  Booked: undefined;
  QuizAnswer: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const KEY_ONBOARDED = '@ckos/onboarded/v1';

type LoaderGateProps = NativeStackScreenProps<RootStackParamList, 'Loader'>;
function LoaderGate({ navigation }: LoaderGateProps) {
  const { ready } = useProfile();

  React.useEffect(() => {
    if (!ready) return;

    (async () => {
      try {
        const onboarded = await AsyncStorage.getItem(KEY_ONBOARDED);
        const goTo: keyof RootStackParamList = onboarded ? 'Home' : 'Onboarding';
        setTimeout(() => {
          navigation.reset({ index: 0, routes: [{ name: goTo }] });
        }, 3000);
      } catch {
        navigation.reset({ index: 0, routes: [{ name: 'Onboarding' }] });
      }
    })();
  }, [ready, navigation]);

  return <LoaderScreen />;
}

type OnboardingGateProps = NativeStackScreenProps<RootStackParamList, 'Onboarding'>;
function OnboardingGate({ navigation }: OnboardingGateProps) {
  const onContinue = React.useCallback(async () => {
    try {
      await AsyncStorage.setItem(KEY_ONBOARDED, '1');
    } catch {}
    navigation.reset({ index: 0, routes: [{ name: 'Home' }] });
  }, [navigation]);

  return <OnboardingScreen onContinue={onContinue} />;
}

export default function App() {
  return (
    <ProfileProvider>
      <SafeAreaProvider>
        <NavigationContainer>
          <StatusBar barStyle="light-content" />
          <Stack.Navigator
            initialRouteName="Loader"
            screenOptions={{ headerShown: false, animation: 'fade' }}
          >
            <Stack.Screen name="Loader" component={LoaderGate} />
            <Stack.Screen name="Onboarding" component={OnboardingGate} />
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="Menu" component={MenuScreen} />
            <Stack.Screen name="Exercises" component={ExercisesScreen} />
            <Stack.Screen name="Articles" component={ArticlesScreen} />
            <Stack.Screen name="Article" component={ArticleScreen} /> 
            <Stack.Screen name="Hints" component={HintsScreen} />
            <Stack.Screen name="QuizAnswer" component={QuizAnswerScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </SafeAreaProvider>
    </ProfileProvider>
  );
}
