<?php

namespace App\Http\Middleware;

use App\Models\Customer;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class CustomerDataFilled
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        // Admin redirect
        if ($user->isAdmin()) {
            return redirect('admin/users');
        }

        $prefix = $request->route()->getPrefix();
        $routeName = $request->route()->getName();
     
        $customer = Customer::where('user_id', $user->id)
            ->with(['questionnaire', 'trainings', 'diet'])
            ->first();

        if (!$customer) {
            return to_route('login');
        }


        $hasUnfilledMeasurements = collect([
            $customer->height_cm,
            $customer->weight_kg,
            $customer->chest_cm,
            $customer->arm_cm,
            $customer->waist_cm,
            $customer->hips_cm,
            $customer->thigh_cm,
            $customer->body_fat_percentage,
        ])->contains(null);

        if ($prefix === '/customer/measurements' && $routeName !== 'customer.measurements.update') {
            if ($hasUnfilledMeasurements) {
                return $next($request);
            }
        }
        
        if ($hasUnfilledMeasurements) {
            return to_route('customer.measurements.create');
        }
    
        $hasQuestionnaire = (bool) $customer->questionnaire;
        $hasDietAndTrainings = $customer->diet && $customer->trainings;

        if ($prefix === '/customer/questionnaire') {
            if ($hasQuestionnaire && $hasDietAndTrainings) {
                return redirect('customer/dashboard');
            } else if (!$hasQuestionnaire) {
                return $next($request);
            }
            return redirect('');
        }

        // Other customer routes
        if (!$hasQuestionnaire) {
            return redirect('customer/questionnaire');
        }

        return $next($request);
    }
}
