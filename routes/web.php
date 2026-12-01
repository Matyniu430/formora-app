<?php

use App\Http\Controllers\ChatController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/chat/advisors', [ChatController::class, 'getAdvisors'])->name('chat-get-advisors');
    Route::post('/chat/messages/get',[ChatController::class,'getMessages'])->name('chat-get-messages');
    Route::post('/chat/messages/new', [ChatController::class, 'store'])->name('chat-new-message');
    Route::post('/chat/messages/typing', [ChatController::class, 'typing'])->name('chat-typing');
});

Route::fallback(function() {
    return Inertia::render('not-found',[]);
});

require __DIR__ . '/settings.php';
require __DIR__ . '/customer.php';
require __DIR__ . '/auth.php';
require __DIR__ . '/admin.php';
