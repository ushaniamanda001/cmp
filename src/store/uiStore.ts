import { create } from 'zustand';
import type { AppTabsParamList } from '@navigation/types';

type TabName = keyof AppTabsParamList;
type TabBadges = Partial<Record<TabName, number>>;

type UiState = {
  tabBadges: TabBadges;
  setTabBadge: (tab: TabName, count: number | undefined) => void;
  clearTabBadge: (tab: TabName) => void;
};

export const useUiStore = create<UiState>((set) => ({
  tabBadges: {},
  setTabBadge: (tab, count) =>
    set((s) => {
      const next = { ...s.tabBadges };
      if (count === undefined || count <= 0) delete next[tab];
      else next[tab] = count;
      return { tabBadges: next };
    }),
  clearTabBadge: (tab) =>
    set((s) => {
      if (!(tab in s.tabBadges)) return s;
      const next = { ...s.tabBadges };
      delete next[tab];
      return { tabBadges: next };
    }),
}));
