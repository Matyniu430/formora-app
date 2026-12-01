<?php

namespace App\Http\Requests\Admin\Trainings;

use Illuminate\Foundation\Http\FormRequest;

class TrainingUpsertRequest extends FormRequest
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
            'customerId' => 'required|numeric',
            'trainingTypes' => 'required|string',
            'exercises' => 'required|string',
            'daysIndexes' => 'required|string',
            'trainingGoal' => "required|string"
        ];
    }
}
