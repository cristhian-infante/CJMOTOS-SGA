<?php

namespace App\Http\Controllers\Logistica;

use App\Http\Controllers\Controller;
use App\Models\Inventario\Ubicacion;
use App\Models\General\Sucursal;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

class UbicacionController extends Controller
{
    public function index()
    {
        $user = Auth::user();
        $canViewAll = $user->can('ubicaciones.view');
        $query = Ubicacion::with('creado_por', 'actualizado_por', 'eliminado_por', 'sucursal');
        
        if (!$canViewAll) {
            $sucursalId = $user->sucursal_id;
            
            $query->where(function ($q) use ($sucursalId) {
                $q->where('sucursal_id', $sucursalId);
            });
        }
        $ubicaciones = $query->latest()->get();
        $sucursales = Sucursal::where('esta_activo', true)->get(['id', 'nombre']);
    
        //return response()->json($ubicaciones);
        return Inertia::render('plataforma/logistica/ubicaciones/index', [
            'ubicaciones' => $ubicaciones,
            'deletedCount' => Ubicacion::onlyTrashed()->count(),
            'sucursales' => $sucursales
        ]);
    }

    public function store(Request $request)
    {
        $user = Auth::user();
        $canViewAll = $user->can('ubicaciones.view');
        
        // Validación
        $validated = $request->validate([
            'sucursal_id' => 'required|exists:sucursales,id',
            'codigo_barras' => 'required|string|max:255|unique:ubicaciones,codigo_barras',
            'pasillo' => 'required|string|max:10',
            'rack' => 'required|string|max:10',
            'nivel' => 'required|integer|min:1|max:10',
            'tipo_almacenamiento' => 'required|in:VIN,REPUESTOS,MIXTO',
            'capacidad_volumetrica' => 'nullable|numeric|min:0',
            'estado' => 'required|in:LIBRE,OCUPADO,RESERVADO,BLOQUEADO',
        ]);
        
        // Si NO puede ver todas las ubicaciones, forzar su sucursal
        if (!$canViewAll) {
            $validated['sucursal_id'] = $user->sucursal_id;
            
            // Verificar que el usuario tenga una sucursal asignada
            if (!$validated['sucursal_id']) {
                return redirect()->back()->with('error', 'No tiene una sucursal asignada.');
            }
        }
        
        // Verificar que la sucursal existe y está activa
        $sucursal = Sucursal::where('id', $validated['sucursal_id'])
            ->where('esta_activo', true)
            ->first();
        
        if (!$sucursal) {
            return redirect()->back()->with('error', 'Sucursal no válida o inactiva.');
        }
        
        // Crear ubicación
        $ubicacion = Ubicacion::create([
            'sucursal_id' => $validated['sucursal_id'],
            'codigo_barras' => $validated['codigo_barras'],
            'pasillo' => strtoupper($validated['pasillo']),
            'rack' => strtoupper($validated['rack']),
            'nivel' => $validated['nivel'],
            'tipo_almacenamiento' => $validated['tipo_almacenamiento'],
            'capacidad_volumetrica' => $validated['capacidad_volumetrica'] ?? null,
            'estado' => $validated['estado'],
            'created_by' => Auth::id(),
        ]);
        
        // Redirigir con mensaje flash
        return redirect()->route('ubicaciones.index')->with('success', 'Ubicación "' . $ubicacion->codigo_barras . '" creada correctamente');
    }

    public function update(Request $request, Ubicacion $ubicacion)
    {
        $user = Auth::user();
        $canViewAll = $user->can('ubicaciones.view');
        
        // Validación
        $validated = $request->validate([
            'sucursal_id' => 'required|exists:sucursales,id',
            'codigo_barras' => 'required|string|max:255|unique:ubicaciones,codigo_barras,' . $ubicacion->id,
            'pasillo' => 'required|string|max:10',
            'rack' => 'required|string|max:10',
            'nivel' => 'required|integer|min:1|max:10',
            'tipo_almacenamiento' => 'required|in:VIN,REPUESTOS,MIXTO',
            'capacidad_volumetrica' => 'nullable|numeric|min:0',
            'estado' => 'required|in:LIBRE,OCUPADO,RESERVADO,BLOQUEADO',
        ]);
        
        // Si NO puede ver todas las ubicaciones, forzar su sucursal
        if (!$canViewAll) {
            $validated['sucursal_id'] = $user->sucursal_id;
            
            // Verificar que el usuario tenga una sucursal asignada
            if (!$validated['sucursal_id']) {
                return redirect()->back()->with('error', 'No tiene una sucursal asignada.');
            }
        }
        
        // Actualizar ubicación
        $ubicacion->update([
            'sucursal_id' => $validated['sucursal_id'],
            'codigo_barras' => $validated['codigo_barras'],
            'pasillo' => strtoupper($validated['pasillo']),
            'rack' => strtoupper($validated['rack']),
            'nivel' => $validated['nivel'],
            'tipo_almacenamiento' => $validated['tipo_almacenamiento'],
            'capacidad_volumetrica' => $validated['capacidad_volumetrica'] ?? null,
            'estado' => $validated['estado'],
            'updated_by' => Auth::id(),
        ]);
        
        return redirect()->route('ubicaciones.index')->with('success', 'Ubicación "' . $ubicacion->codigo_barras . '" actualizada correctamente');
    }

    public function delete(Ubicacion $ubicacion)
    {
        // Verificar si la ubicación está ocupada
        if ($ubicacion->estado === 'OCUPADO') {
            return redirect()->back()->with('error', 'No se puede eliminar una ubicación que está ocupada.');
        }
        
        $ubicacion->update(['deleted_by' => Auth::id()]);
        $ubicacion->delete();
        
        return redirect()->route('ubicaciones.index')->with('success', 'Ubicación "' . $ubicacion->codigo_barras . '" eliminada correctamente');
    }

    public function toggleStatus(Ubicacion $ubicacion)
    {
        $nuevoEstado = $ubicacion->estado === 'LIBRE' ? 'OCUPADO' : 'LIBRE';
        
        $ubicacion->update([
            'estado' => $nuevoEstado,
            'updated_by' => Auth::id(),
        ]);
        
        return redirect()->back()->with([
            'success' => 'Estado de la ubicación actualizado correctamente',
            'flash' => [
                'success' => 'Estado de la ubicación actualizado correctamente'
            ]
        ]);
    }

    public function printBarcode(Ubicacion $ubicacion)
    {
        return Inertia::render('plataforma/logistica/ubicaciones/components/barcode', [
            'ubicacion' => $ubicacion
        ]);
    }

    public function trash()
    {
        $ubicaciones = Ubicacion::onlyTrashed()->with(['creado_por', 'eliminado_por', 'sucursal'])->get();
        
        return Inertia::render('plataforma/logistica/ubicaciones/trash', [
            'ubicaciones' => $ubicaciones
        ]);
    }

    public function restore($id)
    {
        $ubicacion = Ubicacion::onlyTrashed()->findOrFail($id);
        $ubicacion->restore();
        
        return redirect()->route('ubicaciones.trash')->with('success', 'Ubicación restablecida correctamente');
    }

    public function forceDelete($id)
    {
        $ubicacion = Ubicacion::onlyTrashed()->findOrFail($id);
        $ubicacion->forceDelete();
        
        return redirect()->route('ubicaciones.trash')->with('success', 'Ubicación eliminada permanentemente');
    }
}