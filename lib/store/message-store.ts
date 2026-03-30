import {create} from "zustand";
import {formattedInbox} from "@/lib/utils";

type InboxMessage = ReturnType<typeof formattedInbox>[number]

type MessageStore = {
    messages: InboxMessage[] | null,
    selectedMessage: InboxMessage | null,
    setSelectedMessage: (value: InboxMessage | null) => void
}

export const useMessageStore = create<MessageStore>((set) => ({
    messages: null,
    selectedMessage: null,
    setSelectedMessage: (value) => set({selectedMessage: value}),
}))