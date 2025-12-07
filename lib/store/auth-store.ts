import {create} from "zustand";
import {createJSONStorage, persist} from "zustand/middleware";
import {User} from "@/types/utils";

interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    setRole: (r: User["role"]) => void;
    login: (user: User, token: string) => void;
    logout: () => void;
    updateUser: (user: Partial<User>) => void;
}

const noopStorage = {
    getItem: () => null,
    setItem: () => {
    },
    removeItem: () => {
    },
};

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            user: null,
            token: null,
            isAuthenticated: false,
            setRole: (r) =>
                set((state) => ({
                    user: state.user ? {...state.user, role: r} : null,
                })),
            login: (user, token) => set({user, token, isAuthenticated: true}),
            logout: () => set({user: null, token: null, isAuthenticated: false}),
            updateUser: (updatedUser) =>
                set((state) => ({
                    user: state.user ? {...state.user, ...updatedUser} : null,
                })),
        }),
        {
            name: "auth-storage",
            storage: createJSONStorage(() =>
                typeof window !== "undefined" ? localStorage : noopStorage
            ),
        }
    )
);
