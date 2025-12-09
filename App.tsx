import 'react-native-gesture-handler';
import React, { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import AppNavigator from "./src/navigation/AppNavigator";

import { usePredictionStore } from "./src/store/usePredictionStore";

export default function App() {
  const fetchData = usePredictionStore((state) => state.fetchData);

  useEffect(() => {
    fetchData();   // App start → automatic ML data fetch

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AppNavigator />
    </GestureHandlerRootView>
  );
}
