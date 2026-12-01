<?php

namespace App\Helpers;

class ObjectHelpers
{
    public function getInnerObjects($inputs, $dbInnerObjects,callable $filterFn)
    {
        $objectsToAdd = [];
        $objectsToEdit = [];
        $objectsToDelete = [];
        $arrayHelpers = new ArrayHelpers();
        foreach ($inputs as $input) {
            $arr = is_array($dbInnerObjects) ? $dbInnerObjects : $dbInnerObjects->toArray();
            $matched = $arrayHelpers->arrayFind($arr, function ($o) use ($input,$filterFn) {
                return $filterFn($input,$o);
            });

            if ($matched !== null) {
                $objectsToEdit[] = [
                    'dbObject' => $matched,
                    'objectInput' => $input
                ];
            } else {
                $objectsToAdd[] = $input;
            }
        }

        foreach ($dbInnerObjects as $dbInnerObject) {
            $existsInInput = $arrayHelpers->arrayFind($inputs, function ($i) use ($dbInnerObject,$filterFn) {
                return $filterFn($i,$dbInnerObject);
            });

            if ($existsInInput === null) {
                $objectsToDelete[] = $dbInnerObject;
            }
        }
        return [
            'objectsToEdit' => $objectsToEdit,
            'objectsToAdd' => $objectsToAdd,
            'objectsToDelete' => $objectsToDelete
        ];
    }
}
