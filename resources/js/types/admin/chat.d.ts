import { ChatMessage } from ".."

export type AdminUpdatedChatMessages = {
    customerUserId: number,
    messages: ChatMessage[]
}