<?php

namespace App\Http\Controllers\Personas;

use App\Http\Controllers\Controller;
use App\Models\Ventas\Cliente;
use App\Models\General\Sucursal;
use App\Models\Auth\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Redirect;
use Spatie\Permission\Models\Role;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;


class UsuarioController extends Controller
{

    public function index()
    {
        $authUser = Auth::user();
        
        // Nombre exacto según tu captura de BD
        $permisoMaestro = 'usuarios.index';

        // 1. Roles (Tu lógica de jerarquía se mantiene)
        if ($authUser->hasRole('Super Administrador')) {
            $availableRoles = Role::where('guard_name', 'web')->get(['id', 'name']);
        } else {
            $availableRoles = Role::where('guard_name', 'web')
                ->whereNotIn('name', ['Super Administrador', 'Administrador'])
                ->get(['id', 'name']);
        }

        // 2. Consulta de Usuarios
        $query = User::with(['roles', 'sucursal'])
                    ->where('id', '!=', $authUser->id);

        // USAMOS EL NOMBRE CORRECTO AQUÍ
        // Si NO tiene el permiso, filtramos por su sucursal
        if (!$authUser->hasPermissionTo($permisoMaestro)) {
            $query->where('sucursal_id', $authUser->sucursal_id);
        }

        $usuarios = $query->latest()->get();

        // 3. Papelera (Filtrada también)
        $deletedCount = User::onlyTrashed()
            ->when(!$authUser->hasPermissionTo($permisoMaestro), function($q) use ($authUser) {
                return $q->where('sucursal_id', $authUser->sucursal_id);
            })
            ->count();

        return Inertia::render('plataforma/personas/usuarios/Index', [
            'usuarios' => $usuarios,
            'deletedCount' => $deletedCount,
            'sucursales' => Sucursal::all(['id', 'nombre']),
            'roles' => $availableRoles,
        ]);
    }

    public function trash()
    {
        $usuarios = User::onlyTrashed()
                ->with(['roles', 'sucursal','eliminadoPor'])
                ->latest()
                ->get();
        $deletedCount = User::onlyTrashed()->count();
        $sucursales = Sucursal::all(['id', 'nombre']);
        $roles = Role::all(['id', 'name']);

        return Inertia::render('plataforma/personas/usuarios/Trash', [
            'usuarios' => $usuarios,
            'deletedCount' => $deletedCount,
            'sucursales' => $sucursales,
            'roles' => $roles,
        ]);
    }

    public function store(Request $request)
    {
        $username = strtolower(trim(explode('@', $request->email_username)[0]));
        $fullEmail = $username . '@sigacf.com';
        $request->merge(['email' => $fullEmail]);

        $validated = $request->validate([
            'tipo_documento' => 'required|string|max:20|in:DNI,Pasaporte,Otro',
            'documento' => ['required',
                            'unique:users,documento',            
                                function ($attribute, $value, $fail) use ($request) {
                                    if ($request->tipo_documento === 'DNI' && strlen($value) !== 8) {
                                        $fail('El DNI debe tener exactamente 8 caracteres.');
                                    }
                                    if ($request->tipo_documento === 'Pasaporte' && (strlen($value) < 6 || strlen($value) > 12)) {
                                        $fail('El Pasaporte debe tener entre 6 y 12 caracteres.');
                                    }
                                },
                            ],
            'nombres' => 'required|string|max:255|regex:/^[\pL\s]+$/u',
            'apellidos' => 'required|string|max:255|regex:/^[\pL\s]+$/u',
            'sexo' => 'required|in:M,F',
            'direccion' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email',
            'telefono' => 'nullable|string|max:20', // Permitir null
            'sucursal_id' => 'required|exists:sucursales,id',
            'password' => 'required|min:8|confirmed|regex:/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/',
            'roles' => 'array|exists:roles,id', // Validar que los roles existan
        ], [
            'password.regex' => 'La contraseña debe tener al menos una mayúscula, una minúscula y un número',
            'nombres.regex' => 'Solo se permiten letras y espacios',
        ]);

        DB::beginTransaction();
        try {
            $user = User::create([
                'tipo_documento' => $validated['tipo_documento'],
                'documento' => $validated['documento'],
                'nombres' => ucwords(strtolower($validated['nombres'])), // Formatear nombres
                'apellidos' => ucwords(strtolower($validated['apellidos'])),
                'sexo' => $validated['sexo'],
                'direccion' => ucfirst(strtolower($validated['direccion'])),
                'email' => $fullEmail,
                'username' => $username,
                'telefono' => $request->telefono,
                'sucursal_id' => $request->sucursal_id,
                'password' => Hash::make($request->password),
                'esta_activo' => true,
                'registrado_por' => Auth::id(),
            ]);

            // Mejor manejo de roles
            $roles = array_filter((array) $request->roles, 'is_numeric');
            if (!empty($roles)) {
                $user->syncRoles($roles); // syncRoles es más seguro que assignRole
            }

            DB::commit();
            
            return redirect()->back()->with('success', 'Usuario registrado correctamente.');
            
        } catch (\Exception $e) {
            DB::rollBack();
            \Log::error('Error creando usuario: ' . $e->getMessage());
            
            return redirect()->back()
                ->withErrors(['error' => 'Error al registrar usuario: ' . $e->getMessage()])
                ->withInput();
        }
    }

    protected function checkHierarchy(User $targetUser)
    {
        $authUser = Auth::user();

        if ($authUser->id === $targetUser->id) {
            return 'Para realizar cambios en su propia cuenta, utilice el panel de configuración de perfil.';
        }

        if ($targetUser->hasRole('Super Administrador') && !$authUser->hasRole('Super Administrador')) {
            return 'Acción denegada: La cuenta objetivo tiene un nivel de privilegios superior al tuyo.';
        }

        if ($authUser->hasRole('Administrador') && $targetUser->hasRole('Administrador')) {
            return 'Operación denegada: No se permiten modificaciones entre cuentas de nivel administrativo.';
        }

        return null;
    }

    protected function validateRoles(array $requestedRoles)
    {
        $authUser = Auth::user();

        if ($authUser->hasRole('Super Administrador')) {
            return ['allowed' => true, 'roles' => $requestedRoles];
        }

        // Nombres prohibidos para cualquier otro que no sea Super Admin
        $prohibitedNames = ['Super Administrador', 'Administrador'];

        foreach ($requestedRoles as $roleId) {
            $role = Role::find($roleId);
            if ($role && in_array($role->name, $prohibitedNames)) {
                return [
                    'allowed' => false, 
                    'message' => "No tienes permisos para asignar el rol: " . $role->name
                ];
            }
        }

        return ['allowed' => true, 'roles' => $requestedRoles];
    }

    public function update(Request $request, $id)
    {
        $user = User::findOrFail($id);

        if ($error = $this->checkHierarchy($user)) {
            return redirect()->back()->with('error', $error);
        }

        // BLOQUEO DE SEGURIDAD: Validación de roles
        $roleValidation = $this->validateRoles($request->roles ?? []);
        
        if (!$roleValidation['allowed']) {
            return redirect()->back()->with('error', $roleValidation['message']);
        }

        $username = str_replace('@sigacf.com', '', strtolower(trim($request->email_username)));
        $fullEmail = $username . '@sigacf.com';
        $request->merge(['email' => $fullEmail]);

        $validated = $request->validate([
            'tipo_documento' => 'required|string|max:20|in:DNI,Pasaporte,Otro',
            'documento' => 'required|size:8|unique:users,documento,' . $user->id,
            'nombres' => 'required|string|max:255',
            'apellidos' => 'required|string|max:255',
            'sexo' => 'required|in:M,F',
            'direccion' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email,' . $user->id,
            'telefono' => 'nullable|string|max:20',
            'sucursal_id' => 'required|exists:sucursales,id',
            'password' => 'nullable|min:8|confirmed',
        ]);

        $user->fill([
            'tipo_documento' => $validated['tipo_documento'],
            'documento' => $validated['documento'],
            'nombres' => $validated['nombres'],
            'apellidos' => $validated['apellidos'],
            'sexo' => $validated['sexo'],
            'direccion' => $validated['direccion'],
            'email' => $fullEmail,
            'telefono' => $request->telefono,
            'sucursal_id' => $request->sucursal_id,
        ]);

        if ($request->filled('password')) {
            $user->password = Hash::make($request->password);
        }

        $user->save();

        $user->syncRoles($roleValidation['roles']);

        return redirect()->back()->with('success', "Datos actualizados correctamente.");
    }

    public function resetPassword(Request $request, $id)
    {
        $user = User::findOrFail($id);

        if ($error = $this->checkHierarchy($user)) {
            return redirect()->back()->with('error', $error);
        }

        $validated = $request->validate([
            'password' => [
                'required',
                'min:8',
                'regex:/[a-z]/',      // al menos una minúscula
                'regex:/[A-Z]/',      // al menos una mayúscula
                'regex:/[0-9]/',      // al menos un número
            ],
            'force_change' => 'boolean'
        ], [
            'password.regex' => 'La contraseña debe tener al menos una mayúscula, una minúscula y un número',
        ]);

        $user->password = Hash::make($request->password);
        $user->requiere_cambio_contrasena = $request->force_change;
        $user->save();

        $action = $request->force_change ? 'reseteada' : 'actualizada';

        return redirect()->back()->with('success', "Contraseña {$action} correctamente.");
    }

    public function updateStatus(User $usuario)
    {
        // 1. Validar jerarquía (No puedes inhabilitar a un jefe)
        if ($error = $this->checkHierarchy($usuario)) {
            return redirect()->back()->with('error', $error);
        }

        // 2. Cambiar el estado (Asegúrate que el nombre de columna sea 'estado')
        $nuevoEstado = !$usuario->esta_activo; 
        $usuario->update(['esta_activo' => $nuevoEstado]);

        $mensaje = $nuevoEstado 
            ? "El acceso para {$usuario->nombres} {$usuario->apellidos} ha sido habilitado." 
            : "El acceso para {$usuario->nombres} {$usuario->apellidos} ha sido restringido temporalmente.";

        return redirect()->back()->with('success', $mensaje);
    }

    public function delete(User $usuario)
    {
        // 1. Validar jerarquía (No puedes inhabilitar a un jefe)
        if ($error = $this->checkHierarchy($usuario)) {
            return redirect()->back()->with('error', $error);
        }

        $usuario->update(['deleted_by' => Auth::id()]);
        $usuario->delete();

        return redirect()->back()->with('success', "Usuario eliminado correctamente, puedes restaurarlo desde la papelera.");
    }

    public function restore($id)
    {
        $usuario = User::onlyTrashed()->findOrFail($id);
        $authUser = Auth::user();

        // 1. Obtener los datos del usuario que eliminó el registro
        $eliminadoPor = User::find($usuario->deleted_by);

        // 2. Lógica de protección:
        // Si el que eliminó es SUPER_ADMIN, solo otro SUPER_ADMIN puede restaurar.
        if ($eliminadoPor && $eliminadoPor->hasRole('Super Administrador')) {
            if (!$authUser->hasRole('Super Administrador')) {
                return Redirect::back()->with('error', 'Acceso denegado: Privilegios insuficientes para restaurar este elemento (Protección de Super Administrador).');
            }
        }

        // 3. Restaurar si pasa la validación
        $usuario->restore();        
        $usuario->update(['updated_by' => Auth::id()]);
        $usuario->update(['esta_activo' => true]);        
        $usuario->update(['deleted_by' => null]);

        return Redirect::back()->with('success', "Usuario {$usuario->nombres} {$usuario->apellidos} restaurado.");
    }

    public function forceDelete($id)
    {
        $usuario = User::withTrashed()->findOrFail($id);
        $usuario->forceDelete();
        
        return redirect()->back()->with('success', 'Usuario eliminado permanentemente.');
    }

}
