<?php

namespace App\Helpers;

class ModelHelpers
{
    function syncSingleRelation($current, $inputName, $modelClass, $pivotClass, $foreignKey, $exerciseId)
    {
        if (!$current || $current['name'] !== $inputName) {
            $new = $modelClass::where('name', $inputName)->first();
            $current && $pivotClass::where('exercise_id', $exerciseId)
                ->where($foreignKey, $current['id'])
                ->delete();
            $pivotClass::create([
                'exercise_id' => $exerciseId,
                $foreignKey => $new->id,
            ]);
        }
    }
}
