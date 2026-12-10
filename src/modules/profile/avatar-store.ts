import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AvatarState {
  avatars: Record<string, string>;
  setAvatar: (userId: number, dataUrl: string) => void;
  removeAvatar: (userId: number) => void;
}

export const useAvatarStore = create<AvatarState>()(
  persist(
    (set) => ({
      avatars: {},
      setAvatar: (userId, dataUrl) =>
        set((state) => ({ avatars: { ...state.avatars, [userId]: dataUrl } })),
      removeAvatar: (userId) =>
        set((state) => {
          const { [userId]: _removed, ...rest } = state.avatars;
          return { avatars: rest };
        }),
    }),
    { name: 'retail-erp.avatars', version: 1 },
  ),
);

export function useAvatar(userId: number | undefined) {
  return useAvatarStore((s) => (userId === undefined ? undefined : s.avatars[userId]));
}
