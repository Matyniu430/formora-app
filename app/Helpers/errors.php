<?php

namespace App\Helpers;

class ErrorHelpers
{
    public function throwError($msg) {
        return response()->json([
            'err' => $msg
        ],400);
    }
    
}
