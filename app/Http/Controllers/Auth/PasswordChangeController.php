<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;


class PasswordChangeController extends Controller
{
    public function show()
    {
        return Inertia::render('auth/ForcePasswordChange');
    }

    public function update(Request $request)
    {
        $request->validate([
            'password' => [
                'required',
                'confirmed',
                'min:8',
                'regex:/[a-z]/',
                'regex:/[A-Z]/',
                'regex:/[0-9]/',
            ],
        ], [
            'password.regex' => 'La nueva contraseña debe tener al menos una mayúscula, una minúscula y un número',
            'password.confirmed' => 'Las contraseñas no coinciden.'
        ]);

        $user = $request->user();
        $user->password = Hash::make($request->password);
        
        // IMPORTANTE: Aquí desactivamos la marca
        $user->requiere_cambio_contrasena = false;
        $user->save();

        return redirect()->route('dashboard')->with('success', 'Tu contraseña ha sido actualizada correctamente.');
    }
}
