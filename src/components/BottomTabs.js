import React, { useRef, createContext, useContext } from "react";
import { View, Text, StyleSheet } from "react-native";
import { Modalize } from "react-native-modalize";

const BottomSheetContext = createContext();

export function useBottomSheet() {
  return useContext(BottomSheetContext);
}

export default function GlobalBottomSheetProvider({ children }) {
  const sheetRef = useRef(null);

  const openSheet = () => sheetRef.current?.open();
  const closeSheet = () => sheetRef.current?.close();

  return (
    <BottomSheetContext.Provider value={{ openSheet, closeSheet }}>
      {children}

      <Modalize
        ref={sheetRef}
        modalHeight={300}
        handleStyle={{ display: "none" }}
      >
        <View style={styles.box}>
          <Text style={{ fontSize: 20 }}>Global Bottom Sheet</Text>
        </View>
      </Modalize>
    </BottomSheetContext.Provider>
  );
}

const styles = StyleSheet.create({
  box: { padding: 20, justifyContent: "center", alignItems: "center" }
});
