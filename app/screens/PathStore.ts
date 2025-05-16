// // lib/usePathStore.ts
// import { create } from 'zustand';

// interface PathStore {
//   paths: string[];
//   currentIndex: number;
//   setPaths: (newPaths: string[]) => void;
//   nextPath: () => string | null;
//   goToNext: () => void;
// }

// export const usePathStore = create<PathStore>((set, get) => ({
//   paths: [],
//   currentIndex: 0,
//   setPaths: (newPaths) => set({ paths: newPaths, currentIndex: 0 }),
//   nextPath: () => {
//     const { paths, currentIndex } = get();
//     return paths[currentIndex + 1] ?? null;
//   },
//   goToNext: () => {
//     const { paths, currentIndex } = get();
//     if (currentIndex + 1 < paths.length) {
//       set({ currentIndex: currentIndex + 1 });
//     }
//   },
// }));

import { create } from 'zustand';

interface PathStore {
    selectedPages: string[];
    addPage: (page: string) => void;
    removePage: (page: string) => void;
    resetPages: () => void;
    getSelectedPages: () => string[];
    currentIndex: number;
    setCurrentIndex: (index: number) => void;
}

const usePathStore = create<PathStore>((set, get) => ({
  selectedPages: [],
  addPage: (page) =>
    set((state) => {
      const orderedPages = ['RoseEntry', 'BudEntry', 'ThornEntry']; // Desired order
      if (!state.selectedPages.includes(page)) {
          const updatedPages = [...state.selectedPages, page].sort(
              (a, b) => orderedPages.indexOf(a) - orderedPages.indexOf(b)
          );
          return { selectedPages: updatedPages };
      }
      return state; // No changes if the page already exists
  }),
  removePage: (page) =>
    set((state) => {
      if (state.selectedPages.includes(page)) {
        return { selectedPages: state.selectedPages.filter((p) => p !== page) };
      }
      return state; // No changes if the page doesn't exist
    }),
  resetPages: () => set({ selectedPages: [] }), // Clear all selected pages
  getSelectedPages: () => get().selectedPages,
  currentIndex: 0,
  setCurrentIndex: (index) => set({currentIndex: index}),
}));

export default usePathStore;
