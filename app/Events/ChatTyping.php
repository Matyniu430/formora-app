<?php

namespace App\Events;

use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class ChatTyping implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public $senderId;
    public $receiverId;
    public $state;

    /**
     * Create a new event instance.
     */
    public function __construct($senderId, $receiverId,$state)
    {
        $this->senderId = $senderId;
        $this->receiverId = $receiverId;
        $this->state = $state;
    }

    public function broadcastOn(): PrivateChannel
    {
        return new PrivateChannel('chat-typing.' . $this->receiverId . '-' . $this->senderId);
    }

    public function broadcastAs(): string
    {
        return 'ChatTyping';
    }

    public function broadcastWith(): array
    {
        return [
            'state' => $this->state
        ];
    }
}
