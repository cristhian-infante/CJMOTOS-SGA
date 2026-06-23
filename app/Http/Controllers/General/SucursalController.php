<?php

namespace App\Http\Controllers\General;

use App\Http\Controllers\Controller;
use App\Models\General\Sucursal;
use App\Models\Auth\User;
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
        // return response()->json($sucursales);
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


    public function store(Request $request)
    {
        $validated = $request->validate([
            'ruc' => 'required|string|max:20|unique:sucursales,ruc',
            'nombre' => 'required|string|max:255|unique:sucursales,nombre',
            'direccion' => 'required|string|max:500',
            'telefono' => 'nullable|string|max:20',
            'ciudad' => 'required|string|max:100',
            'ubigeo' => 'required|string|max:6',
            'email_contacto' => 'nullable|email|max:100',
            'es_principal' => 'boolean',
        ]);

        // Generar código de sucursal con formato CJM-LIM-01
        $codigoGenerado = $this->generarCodigoSucursal($validated['ciudad']);
        
        // Verificar que el código no exista (por si acaso)
        if (Sucursal::withTrashed()->where('codigo', $codigoGenerado)->exists()) {
            // Si existe, regenerar con siguiente número
            $codigoGenerado = $this->generarCodigoSucursal($validated['ciudad'], true);
        }

        $sucursal = Sucursal::create(array_merge($validated, [
            'codigo' => $codigoGenerado,
            'esta_activo' => true,
            'created_by' => auth()->id(),
            'created_at' => now(),
            'updated_at' => now(),
        ]));

        return Redirect::back()->with('success', "Sucursal {$sucursal->nombre} registrada con código {$codigoGenerado}.");
    }

    /**
     * Genera código de sucursal con formato: CJM-LIM-01
     * 
     * @param string $ciudad
     * @param bool $regenerar Si es true, busca el siguiente número disponible
     * @return string
     */
    private function generarCodigoSucursal(string $ciudad, bool $regenerar = false): string
    {
        // Obtener iniciales de la ciudad (primeras 3 letras en mayúscula)
        $prefijoCiudad = strtoupper(substr($ciudad, 0, 3));
        
        // Buscar el último código con el patrón CJM-{$prefijoCiudad}-XXX
        $ultimoRegistro = Sucursal::withTrashed()
            ->where('codigo', 'LIKE', "CJM-{$prefijoCiudad}-%")
            ->orderBy('codigo', 'desc')
            ->first();
        
        // Determinar el número correlativo
        $nuevoNumero = 1;
        
        if ($ultimoRegistro) {
            // Extraer el número del código existente (ej: CJM-LIM-01 -> 01)
            $partes = explode('-', $ultimoRegistro->codigo);
            $ultimoNumero = isset($partes[2]) ? intval($partes[2]) : 0;
            $nuevoNumero = $ultimoNumero + 1;
        }
        
        // Si se pide regenerar, buscar el primer número disponible
        if ($regenerar) {
            $existe = true;
            $contador = $nuevoNumero;
            while ($existe) {
                $codigoPrueba = "CJM-{$prefijoCiudad}-" . str_pad($contador, 2, '0', STR_PAD_LEFT);
                if (!Sucursal::withTrashed()->where('codigo', $codigoPrueba)->exists()) {
                    $nuevoNumero = $contador;
                    $existe = false;
                }
                $contador++;
            }
        }
        
        // Formatear número con 2 dígitos (01, 02, 03...)
        $numeroFormateado = str_pad($nuevoNumero, 2, '0', STR_PAD_LEFT);
        
        // Retornar código completo: CJM-LIM-01
        return "CJM-{$prefijoCiudad}-{$numeroFormateado}";
    }

    /**
     * Método adicional para actualizar sucursal (opcional)
     */
    public function update(Request $request, $id)
    {
        $sucursal = Sucursal::findOrFail($id);
        
        $validated = $request->validate([
            'ruc' => 'required|string|max:20|unique:sucursales,ruc,' . $id,
            'nombre' => 'required|string|max:255|unique:sucursales,nombre,' . $id,
            'direccion' => 'required|string|max:500',
            'telefono' => 'nullable|string|max:20',
            'ciudad' => 'required|string|max:100',
            'ubigeo' => 'required|string|max:6',
            'email_contacto' => 'nullable|email|max:100',
            'es_principal' => 'boolean',
        ]);
        
        // Si cambia la ciudad, regenerar código
        if ($sucursal->ciudad !== $validated['ciudad']) {
            $nuevoCodigo = $this->generarCodigoSucursal($validated['ciudad']);
            $validated['codigo'] = $nuevoCodigo;
        }
        
        $sucursal->update($validated);
        
        return Redirect::back()->with('success', "Sucursal {$sucursal->nombre} actualizada correctamente.");
    }
}
