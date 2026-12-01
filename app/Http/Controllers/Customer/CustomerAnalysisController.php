<?php

namespace App\Http\Controllers\Customer;

use App\Helpers\DateHelpers;
use App\Http\Controllers\Controller;
use App\Helpers\ErrorHelpers;
use App\Models\Customer;
use App\Models\CustomerBodyAnalysis;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use OpenAI\Laravel\Facades\OpenAI;

class CustomerAnalysisController extends Controller
{
    protected $errorHelpers;
    protected $dateHelpers;
    
    public function __construct()
    {
        $this->errorHelpers = new ErrorHelpers();
        $this->dateHelpers = new DateHelpers();
    }
    public function bodyAnalysisUpsert(Request $request)
    {
        $files = $request->allFiles();
        if (count($files) !== 2) {
            return $this->errorHelpers->throwError('dodaj nowe zdjęcia');
        }
        $customer = Customer::where('user_id', Auth::id())->with('bodyAnalysis')->first();
        $oldImageUrl = null;
        $newImageUrl = null;
        $bodyAnalysis = $customer->bodyAnalysis;
        if ($bodyAnalysis) {
            $uploadDate = Carbon::parse($bodyAnalysis->upload_date);
            $nextAllowedDate = $uploadDate->addMonth();
            $now = Carbon::now();

            if ($now->lessThan($nextAllowedDate)) {
                $daysLeft = intval($now->diffInDays($nextAllowedDate));
                return $this->errorHelpers->throwError("Następną analizę możesz wykonać za $daysLeft dni.");
            }
        }
        foreach ($files as $key => $file) {
            $path = $file->getRealPath();
            [$width, $height, $type] = getimagesize($path);

            $wasResized = false;
            $tempPath = null;

            if ($width > 1280 || $height > 720) {
                $newWidth = 1280;
                $newHeight = intval(($height / $width) * $newWidth);

                switch ($type) {
                    case IMAGETYPE_JPEG:
                        $src = imagecreatefromjpeg($path);
                        $ext = 'jpg';
                        break;
                    case IMAGETYPE_PNG:
                        $src = imagecreatefrompng($path);
                        $ext = 'png';
                        break;
                    case IMAGETYPE_WEBP:
                        $src = imagecreatefromwebp($path);
                        $ext = 'webp';
                        break;
                    default:
                        continue 2;
                }

                $resized = imagecreatetruecolor($newWidth, $newHeight);

                if ($type === IMAGETYPE_PNG) {
                    imagealphablending($resized, false);
                    imagesavealpha($resized, true);
                }

                imagecopyresampled($resized, $src, 0, 0, 0, 0, $newWidth, $newHeight, $width, $height);
                $tempPath = storage_path('app/temp_resized_' . uniqid() . ".$ext");

                switch ($type) {
                    case IMAGETYPE_JPEG:
                        imagejpeg($resized, $tempPath, 90);
                        break;
                    case IMAGETYPE_PNG:
                        imagepng($resized, $tempPath);
                        break;
                    case IMAGETYPE_WEBP:
                        imagewebp($resized, $tempPath);
                        break;
                }

                imagedestroy($src);
                imagedestroy($resized);

                $wasResized = true;
            } else {
                $ext = $file->getClientOriginalExtension();
            }
            $urlPath = "body-analysis/$customer->id/$key.$ext";

            if ($wasResized && $tempPath) {
                Storage::disk('s3')->put($urlPath, file_get_contents($tempPath));
                unlink($tempPath);
            } else {
                Storage::disk('s3')->putFileAs("body-analysis/$customer->id", $file, "$key.$ext");
            }
            $url = Storage::url($urlPath);

            if ($key === "old-image-file-source") {
                $oldImageUrl = $url;
            } else {
                $newImageUrl = $url;
            }
        }
        $result = OpenAI::chat()->create([
            'model' => 'gpt-4o-mini',
            'messages' => [
                [
                    'role' => 'user',
                    'content' => [
                        [
                            'type' => 'text',
                            'text' => 'porównaj sylwetki i oceń progres (napisz maks. 40 słów). 
                                kolejność zdjęć może być przypadkowa, 
                                dlatego wybierz tę lepszą i ją bierz jako tą aktualną, 
                                a gorszą jako tą starszą - nie pisz które to które (po prostu oceń). opisz to szczegółowo. 
                                Napisz punkty gdzie zaszła największa zmiana. 
                                Napisz również czy osoba straciła tkankę tłuszczową, czy nabyła masy mięśniowej. 
                                Nie pisz znaków specjalnych, oprócz kropek i przecinków.'
                        ],
                        [
                            'type' => 'image_url',
                            'image_url' => [
                                'url' => $oldImageUrl,
                            ]
                        ],
                        [
                            'type' => 'image_url',
                            'image_url' => [
                                'url' => $newImageUrl
                            ]
                        ]
                    ]
                ]
            ]
        ]);
        $uploadDate = Carbon::now()->format('Y-m-d H:i:s');
        $analysis = $result->choices[0]->message->content;
        if ($bodyAnalysis) {
            $bodyAnalysis->old_image_url = $oldImageUrl;
            $bodyAnalysis->new_image_url = $newImageUrl;
            $bodyAnalysis->analysis = $analysis;
            $bodyAnalysis->upload_date = $uploadDate;
            $bodyAnalysis->save();
        } else {
            CustomerBodyAnalysis::create([
                'customer_id' => $customer->id,
                'old_image_url' => $oldImageUrl,
                'new_image_url' => $newImageUrl,
                'analysis' => $analysis,
                'upload_date' => $uploadDate
            ]);
        }   
        return response(json_encode([
            'previousImageUrl' => $oldImageUrl,
            'currentImageUrl' => $newImageUrl,
            'possibleUpdateDateInDays' => Carbon::now()->daysInMonth(),
            'content' => $analysis
        ]), 201);
    }
}
