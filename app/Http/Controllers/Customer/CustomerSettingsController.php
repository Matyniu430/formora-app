<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class CustomerSettingsController extends Controller
{
    public function index()
    {
        $customerUserId = Auth::id();
        $customerUser = User::find($customerUserId);
        $customer = Customer::where('user_id',$customerUserId)->first();
        $clientPersonalData = [
            'email' => $customerUser->email,
            'name' => $customerUser->name,
            'phoneNumber' => $customerUser->phone_number,
            'age' => Carbon::parse($customer->date_of_birth)->age
        ];
        
        return Inertia::render('customer/settings',[
            'personalData' => $clientPersonalData
        ]);
    }
}
