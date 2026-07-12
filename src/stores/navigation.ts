import { create } from 'zustand';
import type { AppView } from '@/types';

interface NavigationState {
  currentView: AppView;
  viewParams: Record<string, string>;
  previousView: AppView | null;
  navigate: (view: AppView, params?: Record<string, string>) => void;
  goBack: () => void;
}

export const useNavigationStore = create<NavigationState>((set) => ({
  currentView: 'storefront',
  viewParams: {},
  previousView: null,
  navigate: (view, params = {}) =>
    set((state) => ({
      previousView: state.currentView,
      currentView: view,
      viewParams: params,
    })),
  goBack: () =>
    set((state) => ({
      currentView: state.previousView || 'storefront',
      previousView: null,
      viewParams: {},
    })),
}));