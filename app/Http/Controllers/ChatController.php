<?php

namespace App\Http\Controllers;

use App\Events\ChatTyping;
use App\Events\NewChatMessage;
use App\Helpers\ChatHelpers;
use App\Models\ChatMessage;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ChatController extends Controller
{
    protected $chatValidationRules;
    protected $helpers;
    protected $chatHelpers;

    public function __construct()
    {
        $this->chatValidationRules = [
            'senderId' => 'required|numeric',
            'receiverId' => 'required|numeric'
        ];
        $this->helpers = new class() {
            function getChatUserIds($validated)
            {
                return [$validated['senderId'], $validated['receiverId']];
            }
            function createChatMessage($senderId, $receiverId, $message, $isFile = false)
            {
                $userChatMessagesCount = count(
                    ChatMessage::where('sender_id', $senderId)
                        ->orWhere('receiver_id', $senderId)
                        ->get()
                );
                ChatMessage::create([
                    'receiver_id' => $receiverId,
                    'sender_id' => $senderId,
                    'message' => $message,
                    'is_file' => $isFile,
                    'order' => $userChatMessagesCount + 1
                ]);
                NewChatMessage::dispatch($senderId, $receiverId);
                NewChatMessage::dispatch($receiverId, $senderId);
            }
        };
        $this->chatHelpers = new ChatHelpers();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            ...$this->chatValidationRules,
            'message' => 'string'
        ]);
        $helpers = $this->helpers;
        [$senderId, $receiverId] = $helpers->getChatUserIds($validated);
        $file = $request->file('chat-file');
        if ($file) {
            $path = "chat/files/$senderId";
            $ext = $file->getClientOriginalExtension();
            $urlPath = null;
            if (Storage::disk('s3')->exists($path)) {
                $filesCount = count(Storage::disk('s3')->files($path));
                $fileName = $filesCount + 1 . ".$ext";
                $urlPath = "$path/$fileName";
                Storage::disk('s3')->putFileAs($path, $file, "$fileName");
            } else {
                $fileName = "1.$ext";
                $urlPath = "$path/1.$ext";
                Storage::disk('s3')->putFileAs($path, $file, $fileName);
            }
            $url = Storage::url($urlPath);
            $helpers->createChatMessage($senderId,$receiverId,$url,true);
        }
        if (isset($validated['message'])) {
            $message = $validated['message'];
            $helpers->createChatMessage($senderId,$receiverId,$message,false);
        }
        return response(null, 201);
    }

    public function getAdvisors()
    {
        $admins = User::where('role', 'admin')->get();
        $clientAdvisors = [];

        foreach ($admins as $admin) {
            $clientAdvisors[] = [
                'profilePicUrl' => $admin->profile_pic_url,
                'name' => $admin->name,
                'id' => $admin->id,
                'position' => "założyciel platformy"
            ];
        }

        return response()->json([
            'advisors' => $clientAdvisors
        ], 200);
    }

    public function typing(Request $request)
    {
        $validated = $request->validate([
            ...$this->chatValidationRules,
            'state' => 'required|string'
        ]);
        [$senderId, $receiverId] = $this->helpers->getChatUserIds($validated);
        ChatTyping::dispatch($senderId, $receiverId, $validated['state']);
        return response(null, 200);
    }

    public function getMessages(Request $request)
    {
        $validated = $request->validate($this->chatValidationRules);
        [$senderId, $receiverId] = $this->helpers->getChatUserIds($validated);
        $messages = $this->chatHelpers->getChatMessages($senderId, $receiverId);
        return response()->json([
            'messages' => $messages
        ], 200);
    }
}
