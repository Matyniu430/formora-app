<?php

namespace App\Events;

use App\Helpers\ChatHelpers;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Queue\SerializesModels;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Broadcasting\InteractsWithSockets;

class NewChatMessage implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public $senderId;
    public $receiverId;
    public $chatHelpers;

    public function __construct(int $senderId,int $receiverId)
    {
        $this->senderId = $senderId;
        $this->receiverId = $receiverId;
        $this->chatHelpers = new ChatHelpers();
    }

    public function broadcastOn(): PrivateChannel
    {
        return new PrivateChannel('chat.' . $this->senderId . '-' . $this->receiverId);
    }

    public function broadcastAs(): string
    {
        return 'NewChatMessage';
    }

    public function broadcastWith(): array
    {   
        $chatMessages = $this->chatHelpers->getChatMessages($this->senderId,$this->receiverId);
        return ['messages' => $chatMessages];
    }
}
