<?php

namespace App\Http\Middleware;

use Illuminate\Foundation\Inspiring;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        [$message, $author] = str(Inspiring::quotes()->random())->explode('-');
        $user = $request->user();
        return array_merge(parent::share($request), [
            ...parent::share($request),
            'name' => config('app.name'),
            'quote' => ['message' => trim($message), 'author' => trim($author)],
            'auth' => [
                'user' => $request->user() ? [
                    'id' => $user->id,
                    'nombres' => $user->nombres,
                    'apellidos' => $user->apellidos,
                    'username' => $user->username,
                    'email' => $user->email,
                    'roles' => $user->getRoleNames(), // ← IMPORTANTE: Enviar roles
                    'permissions' => $user->getAllPermissions()->pluck('name'), // ← IMPORTANTE: Enviar permisos
                    'sucursal_id' => $user->sucursal_id,
                    'tipo_documento' => $user->tipo_documento,
                    'documento' => $user->documento,
                    'telefono' => $user->telefono,
                    'direccion' => $user->direccion,
                    'sexo' => $user->sexo,
                    'esta_activo' => $user->esta_activo,
                    'avatar' => $user->avatar ?? null,
                    'email_verified_at' => $user->email_verified_at,
                ] : null,
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
                'warning' => fn () => $request->session()->get('warning'),
                'info' => fn () => $request->session()->get('info'),
            ],
            'translations' => [
                'auth' => trans('auth', [], 'es'),
                'passwords' => trans('passwords', [], 'es'),
                'validation' => trans('validation', [], 'es'),
            ],
        ]);
    }
}
