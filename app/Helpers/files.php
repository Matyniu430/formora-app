<?php

namespace App\Helpers;

class FileHelpers
{
    public function getBasePath($folderName,$name)
    {
        $baseName = preg_replace('/\s+/', '-', trim($name));
        return "$folderName/$baseName/";
    }
}
