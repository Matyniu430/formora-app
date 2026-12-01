<?php

namespace App\Http\Requests\Admin\Diets;

use Illuminate\Foundation\Http\FormRequest;

class DietUpsertRequest extends FormRequest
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
            'meals' => 'required|string',
            'dietDays' => 'required|string',
            'customerId' => 'required|numeric',
            'dietType' => 'required|string',
            'dietGoal' => 'required|string',
            'dietHydration' => "required|numeric",
            'dietProteinIntake' => "required|numeric"
        ];
    }
}
