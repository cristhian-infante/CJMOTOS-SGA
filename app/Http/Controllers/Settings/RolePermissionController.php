<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;
use App\Models\Auth\User;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;


class RolePermissionController extends Controller
{
    /**
     * Muestra la interfaz de gestión de roles y permisos.
     */
    public function index()
    {
        return Inertia::render('settings/roles-permisos/index', [
            // Eager loading para evitar el problema de consultas N+1
            'roles' => Role::with('permissions')->get(),
            
            // Agrupamos para las pestañas (Tabs) de la UI
            'permissionsGrouped' => Permission::all()->groupBy(function($perm) {
                // Si el nombre es "users.edit", el grupo es "users"
                return explode('.', $perm->name)[0]; 
            }),
        ]);
    }

    /**
     * Crea un nuevo rol en la base de datos.
     */
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255|unique:roles,name',
        ], [
            'name.unique' => 'Este nombre de rol ya existe.',
            'name.required' => 'El nombre es obligatorio.'
        ]);

        try {
            // Spatie por defecto usa 'web', pero es buena práctica asegurarlo
            Role::create([
                'name' => $request->name, 
                'guard_name' => 'web'
            ]);

            return back()->with('success', 'Rol creado con éxito.');
        } catch (\Exception $e) {
            // En caso de un error inesperado (ej. conexión BD)
            return back()->with('error', 'Hubo un problema al crear el rol.');
        }
    }

    /**
     * Actualiza los permisos asignados a un rol específico.
     */
    public function update(Request $request, string $id)
    {
        $role = Role::findOrFail($id);

        $request->validate([
            // Validamos el nombre: obligatorio, string, y único (excepto para este mismo rol)
            'name' => 'required|string|max:255|unique:roles,name,' . $role->id,
            'permissions' => 'array',
        ]);
        
        // 1. Actualizar el nombre del rol
        $role->update([
            'name' => $request->name
        ]);

        // 2. Sincronizar permisos
        $role->syncPermissions($request->permissions);

        return back()->with('success', "Rol '{$role->name}' actualizado correctamente.");
    }
    

    /**
     * Elimina un rol (Opcional, pero recomendado tenerlo).
     */
    public function destroy(string $id)
    {
        $role = Role::findOrFail($id);
        
        // Evitar borrar el rol de Super Admin si existe
        if ($role->name === 'administrador' || $role->name === 'super-admin') {
            return back()->with('error', 'No se pueden eliminar roles críticos del sistema.');
        }

        $role->delete();

        return back()->with('success', 'Rol eliminado correctamente.');
    }

    public function bulkDestroy(Request $request)
    {
        // Validamos que llegue un array de ids
        $request->validate([
            'ids' => 'required|array',
            'ids.*' => 'exists:roles,id'
        ]);

        try {
            Role::whereIn('id', $request->ids)->delete();

            return back()->with('success', count($request->ids) . ' roles eliminados correctamente.');
        } catch (\Exception $e) {
            return back()->with('error', 'No se pudieron eliminar algunos roles.');
        }
    }
}