import { create } from 'zustand';

type ToastState = {
  message: string | null;
  show: (message: string) => void;
  clear: () => void;
};

let timeout: ReturnType<typeof setTimeout> | null = null;

export const useToastStore = create<ToastState>((set) => ({
  message: null,
  show: (message) => {
    if (timeout) clearTimeout(timeout);
    set({ message });
    timeout = setTimeout(() => set({ message: null }), 2200);
  },
  clear: () => set({ message: null }),
}));
