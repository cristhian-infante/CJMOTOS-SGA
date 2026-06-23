<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Inertia\Response;
use \App\Models\Auth\User;
use App\Mail\ResetPasswordMail;
use Illuminate\Support\Facades\Mail;

class PasswordResetLinkController extends Controller
{
    /**
     * Show the password reset link request page.
     */
    public function create(Request $request): Response
    {
        return Inertia::render('auth/forgot-password', [
            'status' => $request->session()->get('status'),
        ]);
    }

    /**
     * Handle an incoming password reset link request.
     *
     * @throws \Illuminate\Validation\ValidationException
     */
   public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'email' => 'required|email',
        ]);

        $user = User::where('email', $request->email)->first();
        
        if (!$user) {
            Log::warning('Intento con email no registrado', ['email' => $request->email]);
            return back()->with('status', 'Si el correo electrónico existe en nuestro sistema, recibirás un enlace para restablecer tu contraseña.');
        }

        // Generar token manualmente
        $token = \Illuminate\Support\Facades\Password::createToken($user);
        
        // Enviar correo personalizado
        Mail::to($user->email)->send(new ResetPasswordMail($user, $token));

        Log::info('Enlace de restablecimiento enviado', ['email' => $user->email, 'user_id' => $user->id]);
        
        return back()->with('status', 'Si el correo electrónico existe en nuestro sistema, recibirás un enlace para restablecer tu contraseña.');
    }
}