<?php

namespace App\Http\Requests\Admin\Supplements;

use Illuminate\Foundation\Http\FormRequest;

class SupplementUpsertRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()->isAdmin() ?? false;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => 'required|string',
            'effects' => 'required|string',
            'howToUse' => 'required|string',
            'dosage' => 'required|string',
            'applyTime' => 'required|string',
            'imageUrl' => 'nullable|string'
        ];
    }
}
