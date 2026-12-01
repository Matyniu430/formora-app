<?php

namespace App\Helpers;

class ArrayHelpers
{
    function arrayFind(array $array, callable $callback)
    {
        foreach ($array as $item) {
            if ($callback($item)) return $item;
        }
        return null;
    }
}
