<?php

namespace App\Http\Controllers\Admin;

use App\Helpers\ErrorHelpers;
use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class AdminSettingsController extends Controller
{
    protected $errorHelpers;

    public function __construct()
    {
        $this->errorHelpers = new ErrorHelpers();
    }

    public function index() {
        $adminUserId = Auth::id();
        $user = User::find($adminUserId);
        $profilePicUrl = $user->profile_pic_url;
        $initialUser = [
            'profilePicUrl' => $profilePicUrl
        ];
        return Inertia::render('admin/settings',[
            'initialUser' => $initialUser
        ]);
    }

    public function storeProfilePicture(Request $request) {
        $adminUserId = Auth::id();
        $user = User::find($adminUserId);
        if (!$request->hasFile(null)) {
            $this->errorHelpers->throwError("dodaj zdjęcie");
        }
        $imageFile = $request->file('profile-picture-file-source');
        $ext = $imageFile->getClientOriginalExtension();
        $urlPath = "profile-pictures/$adminUserId/profile-picture.$ext";
        Storage::disk('s3')->putFileAs("profile-pictures/$adminUserId",$imageFile,"profile-picture.$ext");
        $url = Storage::url($urlPath);
        $user->profile_pic_url = $url;
        $user->save();
        return response(null,201);
    }
}
