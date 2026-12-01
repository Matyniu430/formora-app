<?php

namespace App\Http\Controllers\Customer;

use App\Helpers\DateHelpers;
use App\Helpers\ErrorHelpers;
use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\CustomerMeasurementsAnalysis;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class CustomerMeasurementsController extends Controller
{
    protected $upsertValidationRules;
    protected $errorHelpers;
    protected $dateHelpers;
    protected $helpers;

    public function __construct()
    {
        $this->upsertValidationRules = [
            'measurements' => "required|string"
        ];
        $this->errorHelpers = new ErrorHelpers();
        $this->dateHelpers = new DateHelpers();
        $this->helpers = new class {
            function upsertMeasurements($customer,$measurements)
            {
                $map = [
                    'heightCm'           => 'height_cm',
                    'weightKg'           => 'weight_kg',
                    'chestCm'            => 'chest_cm',
                    'armCm'              => 'arm_cm',
                    'waistCm'            => 'waist_cm',
                    'hipsCm'             => 'hips_cm',
                    'thighCm'            => 'thigh_cm',
                    'bodyFatPercentage'  => 'body_fat_percentage',
                ];

                foreach ($map as $jsonKey => $dbField) {
                    $customer->$dbField = $measurements[$jsonKey] ?? null;
                }

                $customer->save();
            }
        };
    }

    public function create()
    {
        return Inertia::render('customer/measurements', []);
    }

    public function store(Request $request)
    {
        $validated = $request->validate($this->upsertValidationRules);
        $customerUserId = Auth::id();
        $customer = Customer::where('user_id', $customerUserId)->first();
        $measurements = json_decode($validated['measurements'], true);
        $this->helpers->upsertMeasurements($customer,$measurements);

        return response()->json([
            'status' => 201
        ], 201);
    }

    public function update(Request $request)
    {
        $validated = $request->validate($this->upsertValidationRules);
        $measurements = json_decode($validated['measurements'], true);
        $customer = Customer::where('user_id', Auth::id())->with('measurementsAnalysis')->first();
        $customerMeasurementsUpdatedAt = $customer->measurements_updated_at;
        [$updatedAt, $currentDate, $diffMonths] = $this->dateHelpers->getDiffMonths($customerMeasurementsUpdatedAt);
        $currentDateFormat = $currentDate->format('Y-m-d');
        $this->helpers->upsertMeasurements($customer,$measurements);
        if ($diffMonths >= 1 || $diffMonths === null) {
            $muscleProportions = [
                'arm'   => 0.10,
                'chest' => 0.62,
                'thigh' => 0.28
            ];

            $weightKg = $measurements['weightKg'];
            $newBodyFatPercentage = $measurements['bodyFatPercentage'];

            $oldWeightKg = $customer->weight_kg;
            $newLeanBodyMass = $weightKg * (1 - $newBodyFatPercentage / 100);
            $oldLeanBodyMass = $oldWeightKg * (1 - $customer->body_fat_percentage / 100);
            $leanBodyMassDiff = $newLeanBodyMass - $oldLeanBodyMass;

            $areaDiffs = ['arm' => 0, 'chest' => 0, 'thigh' => 0];
            foreach ($measurements as $key => $measurement) {
                $snakeCaseKey = strtolower(preg_replace('/([a-z])([A-Z])/', '$1_$2', $key));

                if (in_array($key, ['armCm', 'thighCm', 'chestCm'])) {
                    $oldValue = $customer->$snakeCaseKey;
                    if ($oldValue === null) {
                        throw new \Exception("Brak starej wartości dla {$snakeCaseKey}");
                    }

                    $oldA = pow($oldValue, 2) / (4 * pi());
                    $newA = pow($measurement, 2) / (4 * pi());
                    $diff = max(0, $newA - $oldA);

                    $part = strtolower(str_replace('Cm', '', $key));
                    $areaDiffs[$part] = $diff * $muscleProportions[$part];
                }
            }

            $ASum = array_sum($areaDiffs);

            $gainedMass = [];
            foreach ($areaDiffs as $part => $areaDiff) {
                $gainedMass[$part] = $ASum > 0 ? $leanBodyMassDiff * ($areaDiff / $ASum) : 0;
            }

            $analysis = [];
            foreach ($muscleProportions as $part => $prop) {
                $expected = $leanBodyMassDiff * $prop;
                $efficiency = $expected > 0 ? ($gainedMass[$part] / $expected) * 100 : 0;

                if ($efficiency < 25) {
                    $analysis[$part] = "Tu prawie nic się nie zmieniło. Coś ewidentnie blokuje rozwój – trzeba będzie razem przyjrzeć się Twoim treningom i diecie.";
                } elseif ($efficiency < 50) {
                    $analysis[$part] = "Postęp jest, ale bardzo mały. Podkręcimy trochę trening i dopilnujemy, żeby odżywianie wspierało ten region.";
                } elseif ($efficiency < 75) {
                    $analysis[$part] = "Coś zaczyna się dziać, ale stać Cię na więcej. Zmienimy lekko objętość lub intensywność, żeby przyspieszyć progres.";
                } elseif ($efficiency < 100) {
                    $analysis[$part] = "Jest dobrze – idziesz zgodnie z planem. Wystarczy cierpliwie robić swoje, a efekty będą się kumulować.";
                } elseif ($efficiency < 125) {
                    $analysis[$part] = "Świetna robota – jesteś przed planem! Widać, że trening i dieta współgrają.";
                } elseif ($efficiency < 150) {
                    $analysis[$part] = "Bardzo mocny progres! Tempo jest ponadprzeciętne, a efekty widać gołym okiem.";
                } else {
                    $analysis[$part] = "Kosmos! To już poziom, którego większość osób nigdy nie osiąga. Idealne połączenie treningu, regeneracji i diety.";
                }
            }

            $customerMeasurementsAnalysis = $customer->measurementsAnalysis;
            if ($customerMeasurementsAnalysis) {
                $customerMeasurementsAnalysis->arm_analysis   = $analysis['arm'];
                $customerMeasurementsAnalysis->chest_analysis = $analysis['chest'];
                $customerMeasurementsAnalysis->thigs_analysis = $analysis['thigh'];
                $customerMeasurementsAnalysis->save();
            } else {
                CustomerMeasurementsAnalysis::create([
                    'customer_id'    => $customer->id,
                    'arm_analysis'   => $analysis['arm'],
                    'chest_analysis' => $analysis['chest'],
                    'thigs_analysis' => $analysis['thigh']
                ]);
            }

            $customer->measurements_updated_at = $currentDateFormat;
            $customer->save();
            $measurementsAnalysis = [
                'armAnalysis' => $analysis['arm'],
                'chestAnalysis' => $analysis['chest'],
                'thighsAnalysis' => $analysis['thigh']
            ];
            return response(json_encode([
                ...$measurements,
                'measurementsAnalysis' => $measurementsAnalysis,
                'possibleUpdateDateInDays' => $currentDate->daysInMonth()
            ]), 201);
        } else {
            return $this->errorHelpers->throwError("do aktualizacji pomiarów musi minąć minimalnie miesiąc");
        }
    }
}
