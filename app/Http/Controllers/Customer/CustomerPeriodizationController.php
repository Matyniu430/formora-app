<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\DayOfWeek;
use Carbon\Carbon;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class CustomerPeriodizationController extends Controller
{
    protected $helpers;
    public function __construct()
    {
        $this->helpers = new class {
            function formatWeeks(int $number): string
            {
                if ($number === 1) {
                    return "$number tydzień";
                }
                if ($number % 10 >= 2 && $number % 10 <= 4 && ($number % 100 < 12 || $number % 100 > 14)) {
                    return "$number tygodnie";
                }
                return "$number tygodni";
            }

            function formatDays(int $number): string
            {
                if ($number === 1) {
                    return "$number dzień";
                }
                if ($number % 10 >= 2 && $number % 10 <= 4 && ($number % 100 < 12 || $number % 100 > 14)) {
                    return "$number dni";
                }
                return "$number dni";
            }
        };
    }
    public function index()
    {
        $customerUserId = Auth::id();
        $helpers = $this->helpers;
        $customer = Customer::where('user_id', $customerUserId)
            ->with(['periodization',])->firstOrFail();
        if (isset($customer->periodization)) {
            $periodization = $customer->periodization->with([
                'mesocycles.microcycles.trainings.trainingDayExercises.exercise',
                'mesocycles.dbMesocycle'
            ])->firstOrFail();
            $periodizationStartDate = Carbon::parse($periodization->start_date);
            $microcyclesToAdd = 0;
            $mesocycles = $periodization->mesocycles;
            $mesocycles = $mesocycles->map(function ($mesocycle) use ($periodization, $helpers, $periodizationStartDate, &$microcyclesToAdd) {
                $microcycles = $mesocycle->microcycles;
                $microcyclesAmount = $microcycles->count();
                $microcycleExercises = [];
                foreach ($microcycles as $microcycle) {
                    $trainings = $microcycle->trainings;
                    $exercises = [];
                    foreach ($trainings as $training) {
                        $trainingDayExercises = $training->trainingDayExercises;
                        $dayIndex = DayOfWeek::find($training->day_id)->first()->index;
                        foreach ($trainingDayExercises as $trainingDayExercise) {
                            $exercise = $trainingDayExercise->exercise;
                            $exercises[] = [
                                'heading' => $exercise->name,
                                'videoUrl' => $exercise->video_url,
                                'index' => $trainingDayExercise->order,
                                'dayIndex' => $dayIndex,
                                'sets' => $trainingDayExercise->sets_count,
                                'reps' => $trainingDayExercise->reps_count,
                                'rpe' => $trainingDayExercise->rpe_scale,
                                'breakLength' => $trainingDayExercise->break_length_seconds,
                                'primaryMuscles' => $exercise->primaryMuscleGroups->pluck('name')->toArray(),
                                'secondaryMuscles' => $exercise->secondaryMuscleGroups->pluck('name')->toArray(),
                            ];
                        }
                    }
                    $microcycleExercises[] = [
                        'exercises' => $exercises
                    ];
                }

                $mesocycleName = $mesocycle->dbMesocycle->name;
                $shortDescription = "";
                $mesocycleLength = "";
                $isOngoing = false;
                $currentDate = Carbon::now()->format('Y-m-d');
                $mesocycleStartDate = null;
                $mesocycleEndDate = null;
                switch ($mesocycleName) {
                    case 'ogólny':
                        $shortDescription = 'Celem jest wszechstronne przygotowanie organizmu do dalszych etapów treningu. Obejmuje rozwój ogólnej sprawności, poprawę kondycji, koordynacji ruchowej oraz adaptację układu mięśniowego i nerwowego do obciążeń treningowych. Intensywność jest umiarkowana, a objętość stosunkowo wysoka.';
                        break;
                    case 'hipertroficzny':
                        $shortDescription = 'Głównym celem jest zwiększenie masy mięśniowej poprzez odpowiednią kombinację objętości, intensywności i czasu pod napięciem. W treningu dominują średnie obciążenia i wyższa liczba powtórzeń, aby stymulować przerost włókien mięśniowych.';
                        break;
                    case 'siłowy':
                        $shortDescription = 'Skupia się na zwiększeniu maksymalnej siły mięśniowej poprzez pracę w niskich i średnich zakresach powtórzeń przy dużym obciążeniu. Priorytetem jest poprawa rekrutacji jednostek motorycznych, techniki wykonywania ćwiczeń i adaptacji układu nerwowego do generowania dużej siły.';
                        break;
                    case 'peakingu':
                        $shortDescription = 'Ma na celu przygotowanie organizmu do osiągnięcia maksymalnych wyników w określonym dniu, np. zawodach. Charakteryzuje się redukcją objętości, utrzymaniem lub niewielkim zwiększeniem intensywności oraz dopracowaniem techniki i wyostrzeniem zdolności siłowych, mocy lub szybkości.';
                        break;
                    default:
                        $shortDescription = 'N/A';
                }

                if ($periodization->type === "falowa dniowa") {
                    $mesocycleLength = $helpers->formatDays($microcyclesAmount);
                    $mesocycleStartDate = $periodizationStartDate->addDays($microcyclesToAdd + 1);
                    $mesocycleEndDate = $mesocycleStartDate->copy()->addDays($microcyclesAmount);
                } else {
                    $mesocycleLength = $helpers->formatWeeks($mesocycle->duration_weeks);
                    $mesocycleStartDate = $microcyclesToAdd > 0 ? $periodizationStartDate->addWeeks($microcyclesToAdd)->addDays(1) : $periodizationStartDate;
                    $mesocycleEndDate = $mesocycleStartDate->copy()->addWeeks($microcyclesAmount);
                }

                if ($mesocycleStartDate->format('Y-m-d') <= $currentDate && $mesocycleEndDate->format('Y-m-d') >= $currentDate) {
                    $isOngoing = true;
                }
                $microcyclesToAdd = $microcyclesToAdd + $microcyclesAmount;

                return [
                    'type' => $periodization->type,
                    'isOngoing' => $isOngoing,
                    'heading' => "mezocykl {$mesocycleName}",
                    'shortDescription' => $shortDescription,
                    'mesocycleLength' => $mesocycleLength,
                    'microcyclesAmount' => $microcyclesAmount,
                    'microcycles' => $microcycleExercises,
                ];
            });

            return Inertia::render('customer/periodization', [
                'startDate' => $periodizationStartDate->format('d.m.Y'),
                'endDate' => Carbon::parse($periodization->end_date)->format('d.m.Y'),
                'periodizationType' => $periodization->type,
                'initialMesocycles' => $mesocycles,
                'isAvailable' => true,
            ]);
        }
        return Inertia::render('customer/periodization', [
            'isAvailable' => false,
        ]);
    }
}
