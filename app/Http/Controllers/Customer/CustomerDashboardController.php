<?php

namespace App\Http\Controllers\Customer;

use App\Helpers\ChatHelpers;
use App\Helpers\DateHelpers;
use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\TrainingGoal;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class CustomerDashboardController extends Controller
{
    protected $chatHelpers;
    protected $dateHelpers;
    protected $helpers;

    public function __construct()
    {
        $this->chatHelpers = new ChatHelpers();
        $this->dateHelpers = new DateHelpers();
        $this->helpers = new class {
            function getRemainingDays($diffMonths, $updatedAt, $currentDate)
            {
                if ($diffMonths < 1 && $diffMonths !== null) {
                    $diffDays = $updatedAt->diffInDays($currentDate) - 1;
                    $remainingDays = $updatedAt->daysInMonth() - $diffDays;
                    return (int) $remainingDays;
                } else return 0;
            }
        };
    }

    public function index()
    {
        $helpers = $this->helpers;
        $userId = Auth::id();
        $user = User::find($userId);
        $customer = Customer::where('user_id', $userId)->with(['bodyAnalysis','measurementsAnalysis'])->first();
        $createdAt = Carbon::parse($user->created_at);
        $now = Carbon::now();

        $diffYears = (int) $createdAt->diffInYears($now);
        $afterYears = $createdAt->copy()->addYears($diffYears);

        $diffMonths = (int) $afterYears->diffInMonths($now);
        $afterMonths = $afterYears->copy()->addMonths($diffMonths);

        $daysAfterMonths = $afterMonths->diffInDays($now);
        $diffWeeks = (int) intdiv($daysAfterMonths, 7);
        $diffDays  = (int) ($daysAfterMonths % 7);

        if ($diffYears === 0 && $diffMonths === 0 && $diffWeeks === 0 && $diffDays === 0) {
            $diffDays = 1;
        }

        function getTrimmedValue($number)
        {
            if ($number === null) return '';
            return rtrim(rtrim($number, '0'), '.');
        }

        $clientMeasurements = [
            'heightCm' => getTrimmedValue($customer->height_cm),
            'weightKg' => getTrimmedValue($customer->weight_kg),
            'chestCm' => getTrimmedValue($customer->chest_cm),
            'armCm' => getTrimmedValue($customer->arm_cm),
            'waistCm' => getTrimmedValue($customer->waist_cm),
            'hipsCm' => getTrimmedValue($customer->hips_cm),
            'thighCm' => getTrimmedValue($customer->thigh_cm),
            'bodyFatPercentage' => getTrimmedValue($customer->body_fat_percentage)
        ];
        $bodyAnalysis = $customer->bodyAnalysis;
        $clientCustomer = [
            'userId' => $userId,
            'measurements' => $clientMeasurements,
            'trainingDuration' => [
                'weeks' => $diffWeeks,
                'days' => $diffDays,
                'years' => $diffYears,
                'months' => $diffMonths
            ]
        ];
        if ($bodyAnalysis) {
            $bodyAnalysisUploadDate = $bodyAnalysis->upload_date;
            [$updatedAt, $currentDate, $diffMonths] = $this->dateHelpers->getDiffMonths($bodyAnalysisUploadDate);
            $remainingDays = $helpers->getRemainingDays($diffMonths, $updatedAt, $currentDate);
            $clientCustomer['bodyAnalysis'] = [
                'previousImageUrl' => $bodyAnalysis->old_image_url,
                'currentImageUrl' => $bodyAnalysis->new_image_url,
                'content' => $bodyAnalysis->analysis,
                'possibleUpdateDateInDays' => $remainingDays
            ];
        }
        $customerMeasurementsUpdatedAt = $customer->measurements_updated_at;
        [$updatedAt, $currentDate, $diffMonths] = $this->dateHelpers->getDiffMonths($customerMeasurementsUpdatedAt);
        $measurementsPossibleUpdateDateInDays = $helpers->getRemainingDays($diffMonths, $updatedAt, $currentDate);
        $clientCustomer['measurementsPossibleUpdateDateInDays'] = $measurementsPossibleUpdateDateInDays;
        if (isset($customer->measurementsAnalysis)) {
            $clientCustomer['measurementsAnalysis'] = [
                'armAnalysis' => $customer->measurementsAnalysis->arm_analysis,
                'chestAnalysis' => $customer->measurementsAnalysis->chest_analysis,
                'thighsAnalysis' => $customer->measurementsAnalysis->thigs_analysis
            ];
        }
        $trainingGoal = TrainingGoal::where("customer_id",$customer->id)->pluck('goal')->first();
        $clientCustomer['trainingGoal'] = $trainingGoal;
        return Inertia::render('customer/dashboard', [
            'initialCustomer' => $clientCustomer
        ]);
    }
}
