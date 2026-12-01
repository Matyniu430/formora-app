<?php

namespace App\Http\Requests\Admin\Exercises;

use Illuminate\Foundation\Http\FormRequest;

class ExerciseUpsertRequest extends FormRequest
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
            'name' => 'required|string|max:255',
            'details' => 'required|string',
            'type' => 'required|string',
            'primaryMuscles' => 'required|array',
            'secondaryMuscles' => 'required|array',
            'nervousLoad' => 'required|string',
            'movementPattern' => 'required|string',
            'mistakes' => 'required|string'
        ];
    }
}
