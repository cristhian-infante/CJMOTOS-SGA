<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Models\Sucursal;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Redirect;


class SucursalController extends Controller
{
    public function index()
    {
        $sucursales = Sucursal::withCount('users')->latest()->get();
        $deletedCount = Sucursal::onlyTrashed()->count();
        return Inertia::render('settings/sucursales/Index', [
            'sucursales' => $sucursales,
            'deletedCount' => $deletedCount,
        ]);
    }

    public function trash()
    {
        $sucursales = Sucursal::onlyTrashed()->with('eliminadoPor:id,username')->latest()->get();
        //dd($sucursales);
        return Inertia::render('settings/sucursales/Trash', [
            'sucursales' => $sucursales,
        ]);
    }

    public function store(Request $request) 
    {
        $validated = $request->validate([
            'ruc' => 'required|string|max:20|unique:sucursales,ruc',
            'nombre'    => 'required|string|max:255|unique:sucursales,nombre',
            'direccion' => 'required|string|max:500',
            'telefono'  => 'nullable|string|max:20',
            'ciudad'    => 'required|string|max:100',
            'email_contacto'  => 'nullable|email|max:100',
            'es_principal' => 'boolean',
        ]);

        // Lógica de generación de código profesional
        $prefijo = strtoupper(substr($validated['ciudad'], 0, 3));
        $ultimoRegistro = Sucursal::where('codigo', 'LIKE', "{$prefijo}-%")
            ->withTrashed() 
            ->orderBy('codigo', 'desc')
            ->first();

        $nuevoNumero = $ultimoRegistro ? ((int) substr($ultimoRegistro->codigo, 4)) + 1 : 1;
        $codigoGenerado = $prefijo . '-' . str_pad($nuevoNumero, 3, '0', STR_PAD_LEFT);

        $sucursal = Sucursal::create(array_merge($validated, [
            'codigo' => $codigoGenerado,
            'estado' => true,
        ]));

        return Redirect::back()->with('success', "Sucursal {$sucursal->nombre} registrada con código {$codigoGenerado}.");
    }

    public function update(Request $request, Sucursal $sucursal)
    {
        $validated = $request->validate([
            "ruc" => "required|string|max:20|unique:sucursales,ruc,{$sucursal->id}",
            "nombre" => "required|string|max:255|unique:sucursales,nombre,{$sucursal->id}",
            'direccion' => 'required|string|max:500',
            'telefono'  => 'nullable|string|max:20',
            'ciudad'    => 'required|string|max:100',
            'email_contacto' => 'nullable|email|max:100',
            'es_principal' => 'boolean',
        ]);

        // LÓGICA PARA CAMBIAR LA SUCURSAL PRINCIPAL
        // Si en el formulario se marcó 'es_principal' como true
        if ($request->es_principal) {
            
            // 1. Buscamos si existe OTRA sucursal que sea principal actualmente
            $principalActual = Sucursal::where('es_principal', true)
                                        ->where('id', '!=', $sucursal->id)
                                        ->first();

            // 2. Si existe, le quitamos el rango de principal
            if ($principalActual) {
                $principalActual->update(['es_principal' => false]);
                
                // Opcional: Puedes preparar un mensaje personalizado indicando el cambio
                $mensajeCambio = "La sucursal '{$principalActual->nombre}' dejó de ser principal. ";
            }
        }

        // 3. Actualizamos la sucursal actual con los datos validados
        $sucursal->update($validated);

        $msg = ($mensajeCambio ?? '') . "Datos de la sucursal {$sucursal->nombre} actualizados.";

        return Redirect::back()->with('success', $msg);
    }

    public function updateStatus(Sucursal $sucursal)
    {
        if ($sucursal->esta_activo) {
            $usuariosActivos = $sucursal->users()->count();
            
            if ($usuariosActivos > 0) {
                return redirect()->back()->with('error', 
                    "No se puede inhabilitar: La sucursal '{$sucursal->nombre}' tiene {$usuariosActivos} usuario(s) asignado(s)."
                );
            }
        }

        $nuevoEstado = !$sucursal->esta_activo;
        $sucursal->update(['esta_activo' => $nuevoEstado]);

        return redirect()->back()->with('success', $nuevoEstado 
            ? "Sucursal operativa." 
            : "Sucursal inhabilitada.");
    }

    public function destroy(Sucursal $sucursal)
    {
        if ($sucursal->users()->count() > 0) {
            return Redirect::back()->with('error', 'Acción bloqueada: No puedes eliminar una sucursal que aún tiene personal asignado.');
        }

        $sucursal->update(['deleted_by' => Auth::id()]);
        $sucursal->delete(); 

        return Redirect::back()->with('success', "Sucursal movida a la papelera.");
    }

    public function restore($id)
    {
        $sucursal = Sucursal::onlyTrashed()->findOrFail($id);
        $authUser = Auth::user();

        // 1. Obtener los datos del usuario que eliminó el registro
        $eliminadoPor = User::find($sucursal->deleted_by);

        // 2. Lógica de protección:
        // Si el que eliminó es SUPER_ADMIN, solo otro SUPER_ADMIN puede restaurar.
        if ($eliminadoPor && $eliminadoPor->hasRole('SUPER_ADMIN')) {
            if (!$authUser->hasRole('SUPER_ADMIN')) {
                return Redirect::back()->with('error', 'Acceso denegado: Privilegios insuficientes para restaurar este elemento (Protección de Super Administrador).');
            }
        }

        // 3. Restaurar si pasa la validación
        $sucursal->restore();
        
        // Limpiamos el campo para futuros ciclos de vida
        $sucursal->update(['deleted_by' => null]);

        return Redirect::back()->with('success', "Sucursal {$sucursal->nombre} restaurada.");
    }

    public function forceDelete($id)
    {
        $sucursal = Sucursal::onlyTrashed()->findOrFail($id);
        $authUser = Auth::user();
        
        $eliminadoPor = User::find($sucursal->deleted_by);

        // Protección contra eliminación definitiva de rastros de un Super Admin
        if ($eliminadoPor && $eliminadoPor->hasRole('SUPER_ADMIN') && !$authUser->hasRole('SUPER_ADMIN')) {
            return Redirect::back()->with('error', 'No tienes permisos para borrar permanentemente lo que un SUPER_ADMIN eliminó.');
        }

        $nombre = $sucursal->nombre;
        $sucursal->forceDelete();

        return Redirect::back()->with('success', "Sucursal '{$nombre}' eliminada permanentemente.");
    }
}