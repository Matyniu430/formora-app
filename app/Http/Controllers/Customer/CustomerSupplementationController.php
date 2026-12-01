<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class CustomerSupplementationController extends Controller
{
    public function index()
    {   
        $customerUserId = Auth::id();
        $customer = Customer::where('user_id',$customerUserId)->with('supplements.supplement')->first();
        $clientSupplements = [];
        foreach($customer->supplements as $customerSupplement) {
            $dbSupplement = $customerSupplement->supplement;
            $clientSupplements[] = [
                'name' => $dbSupplement->name,
                'applyTime' => $dbSupplement->apply_time,
                'dosage' => $dbSupplement->dosage,
                'imgUrl' => $dbSupplement->image_url,
                'effects' => $dbSupplement->effects
            ];
        }
        return Inertia::render('customer/supplementation',[
            'initialSupplements' => $clientSupplements
        ]);
    }
}
