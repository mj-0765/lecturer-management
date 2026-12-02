import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { colors } from './src/ui';
import { AuthProvider, useAuth } from './src/AuthContext';
import AuthScreen from './src/screens/AuthScreen';
import ExamListScreen from './src/screens/ExamListScreen';
import ExamScreen from './src/screens/ExamScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import ExamBuilderScreen from './src/screens/ExamBuilderScreen';
import AttemptsScreen from './src/screens/AttemptsScreen';

const Stack = createNativeStackNavigator();
const screenOptions = {
  headerStyle: { backgroundColor: colors.dark }, headerTintColor: '#fff',
  headerTitleStyle: { fontWeight: '700' }, contentStyle: { backgroundColor: colors.bg },
};

function Root() {
  const { user, ready } = useAuth();
  if (!ready) return <View style={{ flex: 1, justifyContent: 'center' }}><ActivityIndicator size="large" /></View>;
  if (!user) return <Stack.Navigator screenOptions={screenOptions}><Stack.Screen name="Auth" component={AuthScreen} options={{ headerShown: false }} /></Stack.Navigator>;
  if (user.role === 'student') return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="Exams" component={ExamListScreen} options={{ title: 'Student Portal' }} />
      <Stack.Screen name="Exam" component={ExamScreen} options={{ title: 'Examination', headerBackVisible: false, gestureEnabled: false }} />
    </Stack.Navigator>
  );
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="Dashboard" component={DashboardScreen} options={{ title: 'Lecturer Portal' }} />
      <Stack.Screen name="Builder" component={ExamBuilderScreen} options={{ title: 'Exam Builder' }} />
      <Stack.Screen name="Attempts" component={AttemptsScreen} options={{ title: 'Attempts & Marking' }} />
    </Stack.Navigator>
  );
}

export default function App() {
  return <AuthProvider><NavigationContainer><Root /></NavigationContainer></AuthProvider>;
}
