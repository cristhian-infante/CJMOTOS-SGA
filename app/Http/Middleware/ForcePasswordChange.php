<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Illuminate\Support\Facades\Auth;

class ForcePasswordChange
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
       $user = Auth::user();

        // Si el usuario debe cambiar clave y NO está ya en la ruta de cambio o haciendo logout
        if ($user && $user->requiere_cambio_contrasena) {
            if (!$request->routeIs('password.force-change') && 
                !$request->routeIs('password.update-forced') && 
                !$request->routeIs('logout')) {
                
                return redirect()->route('password.force-change')
                    ->with('warning', 'Por seguridad, debes actualizar tu contraseña antes de continuar.');
            }
        }

        return $next($request);
    }
}
