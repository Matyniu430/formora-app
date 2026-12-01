<?php

use App\Http\Controllers\Customer\CustomerAnalysisController;
use App\Http\Controllers\Customer\CustomerDashboardController;
use App\Http\Controllers\Customer\CustomerDietController;
use App\Http\Controllers\Customer\CustomerExercisesLibraryController;
use App\Http\Controllers\Customer\CustomerQuestionnaireController;
use App\Http\Controllers\Customer\CustomerMeasurementsController;
use App\Http\Controllers\Customer\CustomerPeriodizationController;
use App\Http\Controllers\Customer\CustomerSettingsController;
use App\Http\Controllers\Customer\CustomerSupplementationController;
use App\Http\Controllers\Customer\CustomerTrainingController;
use App\Http\Controllers\Customer\CustomerWeakLinksController;
use App\Http\Middleware\CustomerDataFilled;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', CustomerDataFilled::class])
    ->prefix('customer')          
    ->name('customer.')           
    ->group(function () {
        Route::get('/dashboard', [CustomerDashboardController::class, 'index'])->name('dashboard');
        Route::get('/training', [CustomerTrainingController::class, 'index'])->name('training');
        Route::get('/diet', [CustomerDietController::class, 'index'])->name('diet');
        Route::get('/supplementation', [CustomerSupplementationController::class, 'index'])->name('supplementation');
        Route::get('/exercises', [CustomerExercisesLibraryController::class, 'index'])->name('exercises');
        Route::get('/periodization', [CustomerPeriodizationController::class, 'index'])->name('periodization');
        Route::get('/weak-links', [CustomerWeakLinksController::class, 'index'])->name('weak_links'); // changed hyphen to underscore
        Route::get('/settings', [CustomerSettingsController::class, 'index'])->name('settings');
        Route::post('/analysis/body/upsert', [CustomerAnalysisController::class, 'bodyAnalysisUpsert'])->name('analysis.body.upsert');
        Route::post('/training/own-activity/store', [CustomerTrainingController::class, 'storeOwnActivity'])->name('training.store_own_activity');
        Route::post('/training/plan-change-request/upsert', [CustomerTrainingController::class, 'upsertPlanChangeRequest'])->name('training.upsert_plan_change_request');
        Route::post('/diet/diet-change-request/upsert', [CustomerDietController::class, 'upsertDietChangeRequest'])->name('diet.upsert_diet_change_request');
        Route::post('/diet/own-diet-day-dish/store', [CustomerDietController::class, 'storeOwnDish'])->name('diet.store_own_dish');
        Route::post('/diet/dish-change-request/store', [CustomerDietController::class, 'store_dish_change_request'])->name('diet.store_dish_change_request');
    });

Route::middleware(['auth', CustomerDataFilled::class])
    ->prefix('customer/measurements')    
    ->name('customer.measurements.')       
    ->group(function () {
         Route::post('update', [CustomerMeasurementsController::class, 'update'])->name('update');
        Route::post('store',[CustomerMeasurementsController::class,'store'])->name('store');
       Route::get('',[CustomerMeasurementsController::class,'create'])->name('create');
    });

Route::middleware(['auth', CustomerDataFilled::class])
    ->prefix('customer/questionnaire')    
    ->name('customer.questionnaire.')       
    ->group(function () {
        Route::post('/upsert', [CustomerQuestionnaireController::class, 'upsert'])->name('upsert');
        Route::get('', [CustomerQuestionnaireController::class, 'index'])->name('index');
    });