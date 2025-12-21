import {create} from "zustand";
import {persist} from "zustand/middleware";
import {User} from "@/types/utils";

interface AuthState {
    user: User | null;
    setUser: (user: User | null) => void;
    // updateUser: (user: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            setUser: (user: User | null) => set({user}),
            // updateUser: (updatedUser) =>
            //     set((state) => ({
            //         user: state.user ? {...state.user, ...updatedUser} : null,
            //     })),
        }),
        {
            name: "auth-storage",
            partialize: (state) => ({
                user: state.user,
            })
        }
    )
);
