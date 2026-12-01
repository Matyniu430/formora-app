<?php

namespace App\Helpers;

use Carbon\Carbon;

class DateHelpers
{
    function getDiffMonths($updatedAt)
    {
        $updatedAt = $updatedAt !== null ? Carbon::parse($updatedAt) : null;
        $currentDate = Carbon::now();
        if ($updatedAt !== null) {
            $diffMonths = $updatedAt->diffInMonths($currentDate);
            return [$updatedAt, $currentDate, $diffMonths];
        }
        return [$updatedAt, $currentDate, null];
    }
}
