import { create } from 'zustand';

interface PredictionHistory {
  id: string;
  type: 'crop' | 'fertilizer';
  date: string;
  result: string;
  inputs: any;
  location?: string;
}

interface AppState {
  hasOnboarded: boolean;
  setOnboarded: (val: boolean) => void;
  weather: any;
  setWeather: (data: any) => void;
  location: { lat: number; lon: number } | null;
  setLocation: (loc: { lat: number; lon: number } | null) => void;
  history: PredictionHistory[];
  addHistory: (item: PredictionHistory) => void;
  removeHistory: (id: string) => void;
  clearHistory: () => void;
  currentPrediction: any;
  setCurrentPrediction: (data: any) => void;
}

export const useAppStore = create<AppState>((set) => ({
  hasOnboarded: false,
  setOnboarded: (val) => set({ hasOnboarded: val }),
  weather: null,
  setWeather: (data) => set({ weather: data }),
  location: null,
  setLocation: (loc) => set({ location: loc }),
  history: [],
  addHistory: (item) => set((state) => ({ history: [item, ...state.history] })),
  removeHistory: (id) => set((state) => ({ history: state.history.filter((h) => h.id !== id) })),
  clearHistory: () => set({ history: [] }),
  currentPrediction: null,
  setCurrentPrediction: (data) => set({ currentPrediction: data }),
}));
