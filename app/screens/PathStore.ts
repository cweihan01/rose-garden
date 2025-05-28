import { create } from 'zustand';

interface JournalData {
  rose?: string;
  bud?: string;
  thorn?: string;
}

interface PathStore {
    selectedPages: string[];
    addPage: (page: string) => void;
    removePage: (page: string) => void;
    resetPages: () => void;
    getSelectedPages: () => string[];
    currentIndex: number;
    setCurrentIndex: (index: number) => void;

    // for journal data 
    journalData: JournalData;
    setJournalData: (entry: Partial<JournalData>) => void;
    resetJournalData: () => void;
    clearJournalEntry: (type: 'rose' | 'bud' | 'thorn') => void;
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
  setCurrentIndex: (index) => {
  console.log('Current Index set to:', index);
  set({ currentIndex: index });
},

  journalData: {},
  setJournalData: (entry) => 
    set((state) => ({ journalData: { ...state.journalData, ...entry } })),
  resetJournalData: () => set({ journalData: {} }),
  clearJournalEntry: (type) =>
    set((state) => ({
      journalData: {
        ...state.journalData,
        [type]: undefined, // Clear the field
      },
    })),
}));

export default usePathStore;
