<?php

namespace App\Http\Controllers\Admin;

use App\Helpers\ErrorHelpers;
use App\Helpers\FileHelpers;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\Supplements\SupplementUpsertRequest;
use App\Models\Supplement;
use App\Models\CustomerSupplement;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class AdminSupplementsController extends Controller
{
    protected $userUpsertValidationRules;
    protected $errorHelpers;
    protected $fileHelpers;
    protected $helpers;

    public function __construct()
    {
        $this->userUpsertValidationRules = [
            'customerId' => 'required|string',
            'supplementIds' => 'required|string',
        ];
        $this->errorHelpers = new ErrorHelpers();
        $this->fileHelpers = new FileHelpers();
        $this->helpers = new class($this->fileHelpers) {
            private $fileHelpers;

            public function __construct($fileHelpers)
            {
                $this->fileHelpers = $fileHelpers;
            }
            function storeSupplementImageFile($file, $key, $supplementName)
            {
                $ext = $file->getClientOriginalExtension();
                $basePath = $this->fileHelpers->getBasePath('supplements', $supplementName);
                $url = "$basePath" . $key . ".$ext";
                Storage::disk('s3')->putFileAs($basePath, $file, "$key.$ext");
                $imageUrl = Storage::url($url);
                return $imageUrl;
            }
        };
    }

    public function index()
    {
        $supplements = Supplement::all();
        $clientSupplements = [];
        foreach ($supplements as $supplement) {
            $clientSupplements[] = [
                'id' => $supplement->id,
                'name' => $supplement->name,
                'imageFileSource' => $supplement->image_url,
                'effects' => $supplement->effects,
                'dosage' => $supplement->dosage,
                'applyTime' => $supplement->apply_time,
                'howToUse' => $supplement->how_to_use,
            ];
        }
        return Inertia::render('admin/supplements', [
            'initialSupplements' => $clientSupplements
        ]);
    }

    public function store(SupplementUpsertRequest $request)
    {
        $validated = $request->validated();
        $errorHelpers = $this->errorHelpers;
        $helpers = $this->helpers;
        $supplementName = $validated['name'];
        $existingSupplement = Supplement::where('name', $supplementName)->first();
        if ($existingSupplement !== null) {
            return $errorHelpers->throwError('suplement ' . $supplementName . " już istnieje");
        }
        if (!$request->hasFile(null)) {
            return $errorHelpers->throwError('brak zdjęcia suplementu');
        }
        $key = 'supplement-preview-image-file';
        $file = $request->file($key);
        $imageUrl = $helpers->storeSupplementImageFile($file, $key, $supplementName);
        $supplement = Supplement::create([
            'name' => $validated['name'],
            'image_url' => $imageUrl,
            'how_to_use' => $validated['howToUse'],
            'effects' => $validated['effects'],
            'apply_time' => $validated['applyTime'],
            'dosage' => $validated['dosage']
        ]);

        return response()->json(
            [
                ...$validated,
                'id' => $supplement->id,
                'imageFileSource' => $imageUrl
            ],
            200
        );
    }

    public function update(SupplementUpsertRequest $request)
    {
        $validated = $request->validated();
        $helpers = $this->helpers;
        $supplementName = $validated['name'];
        $dbSupplement = Supplement::where('name', $supplementName)->first();
        $dbSupplement->effects = $validated['effects'];
        $dbSupplement->apply_time = $validated['applyTime'];
        $dbSupplement->how_to_use = $validated['howToUse'];
        $dbSupplement->dosage = $validated['dosage'];
        $key = 'supplement-preview-image-file';
        $file = $request->file($key);
        $newImageUrl = null;
        if ($file !== null) {
            $newImageUrl = $helpers->storeSupplementImageFile($file, $key, $supplementName);
        }
        $dbSupplement->save();
        return response()->json([
            ...$validated,
            'id' => $dbSupplement->id,
            'imageFileSource' => $validated['imageUrl'] ?? $newImageUrl
        ]);
    }

    public function destroy(Supplement $supplement)
    {
        if ($supplement) {
            $supplement->delete();
            return response(null, 200);
        }
        return response(null, 404);
    }

    public function all()
    {
        $supplements = Supplement::all(['id', 'name']);
        return response()->json($supplements, 200);
    }

    public function userStore(Request $request)
    {
        $validated = $request->validate($this->userUpsertValidationRules);
        $customerId = $validated['customerId'];
        $supplementIds = json_decode($validated['supplementIds'], true);
        foreach ($supplementIds as $supplementId) {
            CustomerSupplement::create([
                'customer_id' => $customerId,
                'supplement_id' => $supplementId
            ]);
        }

        return response()->json([
            'customerId' => (int) $customerId,
            'supplementIds' => $supplementIds
        ], 200);
    }

    public function userUpdate(Request $request)
    {
        $validated = $request->validate($this->userUpsertValidationRules);
        $customerId = $validated['customerId'];
        $supplementIds = json_decode($validated['supplementIds'], true);
        $dbCustomerSupplementIds = CustomerSupplement::where('customer_id', $customerId)->pluck('supplement_id');
        foreach ($supplementIds as $supplementId) {
            if (!in_array($supplementId, $dbCustomerSupplementIds->toArray())) {
                CustomerSupplement::create([
                    'customer_id' => $customerId,
                    'supplement_id' => $supplementId
                ]);
            }
        }
        foreach ($dbCustomerSupplementIds as $dbCustomerSupplementId) {
            if (!in_array($dbCustomerSupplementId,$supplementIds)) {
                CustomerSupplement::where('supplement_id',$dbCustomerSupplementId)->delete();
            }
        }
        return response()->json([
            'customerId' => (int) $customerId,
            'supplementIds' => $supplementIds
        ],200);
    }
}
