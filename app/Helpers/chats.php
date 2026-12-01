<?php

namespace App\Helpers;

use App\Models\ChatMessage;

class ChatHelpers
{
    function getChatMessages($senderId, $receiverId)
    {
        $query = ChatMessage::with('sender')
            ->orderBy('order', 'asc')
            ->whereIn('sender_id', [$senderId, $receiverId])
            ->whereIn('receiver_id', [$senderId, $receiverId]);

        $chatMessages = $query->get();
        $responseChatMessages = $chatMessages->map(function ($chatMessage) use ($senderId) {
            $isSender = $chatMessage->sender_id === (int)$senderId;
            return [
                'name' => $isSender ? 'Ty' : $chatMessage->sender->name,
                'content' => $chatMessage->message,
                'isFile' => $chatMessage->is_file
            ];
        });
        return $responseChatMessages;
    }
}
