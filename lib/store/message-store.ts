import {create} from "zustand";
import {Message} from "@/types/utils";
import {initialMessages} from "@/constants/utils";

type MessageStore = {
    messages: Message[],
    selectedMessage: Message | null,
    addMessages: (message: Message) => void,
    setSelectedMessage: (value: Message | null) => void
    markAsRead: (id: number) => void,
}

export const useMessageStore = create<MessageStore>((set) => ({
    messages: initialMessages,
    selectedMessage: null,
    addMessages: (message) =>
        set((state) => ({
            messages: [message, ...state.messages],
        })),
    setSelectedMessage: (value) => set({selectedMessage: value}),
    markAsRead: (id) => set((state) => ({
        messages: state.messages.map((msg) =>
            msg.id === id ? {...msg, unread: false} : msg
        )
    })),
}))