import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import PredictionScreen from '../screens/Prediction';
import StateRechargeScreen from "../screens/StateRechargeScreen";

import HomeScreen from '../screens/Home';
import StationsScreen from '../screens/Stations';
import TrendsScreen from '../screens/Trends';
import MapScreen from '../screens/Map';
import StationDetailScreen from '../screens/StationDetail';
import Analysis from '../screens/Analysis';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Stations" component={StationsScreen} />
        <Stack.Screen name="Trends" component={TrendsScreen} />
        <Stack.Screen name="Map" component={MapScreen} />

        <Stack.Screen
          name="StateRecharge"
          component={StateRechargeScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen name="Prediction" component={PredictionScreen} />
        <Stack.Screen name="StationDetail" component={StationDetailScreen} />
        <Stack.Screen name="Analysis" component={Analysis} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
