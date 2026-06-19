<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthService
{
    public function login(array $credentials): array
    {
        $userName = $this->decrypt($credentials['user_name']);
        $password = $this->decrypt($credentials['password']);

        $user = User::where('email', $userName)->first();

        if (!$user || !Hash::check($password, $user->password)) {
            throw ValidationException::withMessages([
                'user_name' => ['The provided credentials are incorrect.'],
            ]);
        }

        $token = $user->createToken('auth-token')->plainTextToken;

        return [
            'user' => $user,
            'token' => $token,
        ];
    }

    public function logout($user): void
    {
        $user->currentAccessToken()->delete();
    }

    private function decrypt(string $encrypted): string
    {
        $parts = explode('::', $encrypted);
        if (count($parts) === 3) {
            return base64_decode($parts[1]);
        }
        return $encrypted;
    }
}
