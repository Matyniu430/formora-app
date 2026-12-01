<?php 

namespace App\Helpers;

use App\Models\Customer;
use Illuminate\Support\Facades\Auth;

class ChangeRequestHelpers
{
    function upsertChangeRequest($reason,$newType,$newGoal,$model,$relationName) {
        $customerUserId = Auth::id();
        $customer = Customer::where('user_id',$customerUserId)->with($relationName)->first();
        $changeRequestObj = $customer->$relationName;
        if ($changeRequestObj === null) {
            $model::create([
                'reason' => $reason,
                'new_goal' => $newGoal,
                'new_type' => $newType,
                'customer_id' => $customer->id
            ]);
        }
        else {
            $changeRequestObj->reason = $reason;
            $changeRequestObj->new_type = $newType;
            $changeRequestObj->new_goal = $newType;
            $changeRequestObj->save();
        }
        return response()->json([
            'status' => 201
        ],201);
    }
}
