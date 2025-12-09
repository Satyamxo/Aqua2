import { create } from "zustand";

export const usePredictionStore = create((set) => ({
  data: null,
  loading: false,
  error: null,

  fetchData: async () => {
    set({ loading: true, error: null });

    try {
      const res = await fetch("http://10.0.2.2:5000/predict", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        
      });

      const json = await res.json();
      
console.log("PREDICTION JSON:", json);

      set({
        data: json,
        loading: false,
      });

    } catch (err) {
      set({
        error: err.message,
        loading: false,
      });
    }
  },
}));
