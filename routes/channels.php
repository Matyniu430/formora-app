<?php

use App\Models\User;
use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('App.Models.User.{id}', function ($user, $id) {
    return (int) $user->id === (int) $id;
});

Broadcast::channel('chat.{sender_id}-{receiver_id}', function (User $user,int $sender_id) {
    return $user->id === $sender_id;
});

Broadcast::channel('chat-typing.{receiver_id}-{sender_id}',function (User $user,int $receiver_id) {
    return $user->id === $receiver_id;
});