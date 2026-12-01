<?php

use App\Http\Controllers\Admin\AdminDietsController;
use App\Http\Controllers\Admin\AdminExercisesController;
use App\Http\Controllers\Admin\AdminPeriodizationsController;
use App\Http\Controllers\Admin\AdminSettingsController;
use App\Http\Controllers\Admin\AdminSupplementsController;
use App\Http\Controllers\Admin\AdminTrainingsController;
use App\Http\Controllers\Admin\AdminUsersController;
use App\Http\Controllers\Admin\AdminWeakLinksController;
use App\Http\Middleware\IsAdmin;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth',IsAdmin::class])->group(function () {

    Route::get('admin/users', [AdminUsersController::class, 'index'])->name('admin.users.index');

    Route::prefix('admin/exercises')->name('admin.exercises.')->group(function () {
        Route::get('/', [AdminExercisesController::class, 'index'])->name('index');
        Route::post('store', [AdminExercisesController::class, 'store'])->name('store');
        Route::post('update', [AdminExercisesController::class, 'update'])->name('update');
        Route::post('all', [AdminExercisesController::class, 'all'])->name('all');
        Route::post('get', [AdminExercisesController::class, 'get'])->name('get');
        Route::delete('{exercise}', [AdminExercisesController::class, 'destroy'])->name('destroy');
    });

    Route::prefix('admin/diets')->name('admin.diets.')->group(function () {
        Route::post('store', [AdminDietsController::class, 'store'])->name('store');
        Route::post('update', [AdminDietsController::class, 'update'])->name('update');
        Route::delete('diet-change-request/{request}', [AdminDietsController::class, 'deleteDietChangeRequest'])->name('diet_change_request.delete');
        Route::delete('dish-change-requests', [AdminDietsController::class, 'deleteDishChangeRequests'])->name('dish_change_requests.delete');
    });

    Route::prefix('admin/dishes')->name('admin.dishes.')->group(function () {
        Route::post('all', [AdminDietsController::class, 'all'])->name('all');
        Route::post('get', [AdminDietsController::class, 'get'])->name('get');
    });

    Route::prefix('admin/weak-links')->name('admin.weak_links.')->group(function () {
        Route::get('/', [AdminWeakLinksController::class, 'index'])->name('index');
        Route::post('store', [AdminWeakLinksController::class, 'store'])->name('store');
        Route::post('update', [AdminWeakLinksController::class, 'update'])->name('update');
        Route::delete('{exercise}', [AdminWeakLinksController::class, 'destroy'])->name('destroy');
    });

    Route::prefix('admin/trainings')->name('admin.trainings.')->group(function () {
        Route::post('store', [AdminTrainingsController::class, 'store'])->name('store');
        Route::post('update', [AdminTrainingsController::class, 'update'])->name('update');
        Route::delete('plan-change-request/{request}', [AdminTrainingsController::class, 'deletePlanChangeRequest'])->name('plan_change_request.delete');
    });

    Route::prefix('admin/periodizations')->name('admin.periodizations.')->group(function () {
        Route::post('store', [AdminPeriodizationsController::class, 'store'])->name('store');
        Route::post('update', [AdminPeriodizationsController::class, 'update'])->name('update');
    });

    Route::prefix('admin/supplements')->name('admin.supplements.')->group(function () {
        Route::get('/', [AdminSupplementsController::class, 'index'])->name('index');
        Route::post('store', [AdminSupplementsController::class, 'store'])->name('store');
        Route::post('update', [AdminSupplementsController::class, 'update'])->name('update');
        Route::post('all', [AdminSupplementsController::class, 'all'])->name('all');
        Route::delete('{supplement}', [AdminSupplementsController::class, 'destroy'])->name('destroy');
    });

    Route::prefix('admin/user-supplements')->name('admin.user_supplements.')->group(function () {
        Route::post('store', [AdminSupplementsController::class, 'userStore'])->name('store');
        Route::post('update', [AdminSupplementsController::class, 'userUpdate'])->name('update');
    });

    Route::prefix('admin/settings')->name('admin.settings.')->group(function () {
        Route::get('/', [AdminSettingsController::class, 'index'])->name('index');
        Route::post('/store-profile-pic', [AdminSettingsController::class, 'storeProfilePicture'])->name('store_profile_picture');
    });
});
