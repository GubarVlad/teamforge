<?php

namespace App\Actions\Fortify;

use App\Concerns\PasswordValidationRules;
use App\Concerns\ProfileValidationRules;
use App\Models\User;
use Illuminate\Support\Facades\Validator;
use Laravel\Fortify\Contracts\CreatesNewUsers;

class CreateNewUser implements CreatesNewUsers
{
    use PasswordValidationRules, ProfileValidationRules;

    /**
     * Validate and create a newly registered user.
     *
     * @param  array<string, string>  $input
     */
    public function create(array $input): User
    {
        Validator::make($input, [
            ...$this->profileRules(),
            'password' => $this->passwordRules(),
            'codeforces_handle' => ['nullable', 'string', 'max:64'],
            'atcoder_handle' => ['nullable', 'string', 'max:64'],
        ])->validate();

        $user = User::create([
            'name' => $input['name'],
            'email' => $input['email'],
            'password' => $input['password'],
            'role' => 'member',
            'title' => 'ICPC Competitor',
            'codeforces_handle' => $input['codeforces_handle'] ?? strtolower(str_replace(' ', '_', $input['name'])),
            'atcoder_handle' => $input['atcoder_handle'] ?? null,
            'locale' => $input['locale'] ?? 'en',
        ]);

        $user->forceFill(['email_verified_at' => now()])->save();

        return $user;
    }
}
