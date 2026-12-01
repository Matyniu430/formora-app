<?php

namespace App\Http\Requests\Admin\WeakLinks;

use Illuminate\Foundation\Http\FormRequest;

class WeakLinkUpsertRequest extends FormRequest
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
            'details' => 'required|string',
            'type' => 'required|string',
            'primaryMuscles' => 'required|array',
            'exercises' => 'nullable|string|required_without:tests',
            'tests' => 'nullable|string|required_without:exercises'
        ];
    }
}
