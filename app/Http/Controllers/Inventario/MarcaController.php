<?php

namespace App\Http\Controllers\Inventario;

use App\Http\Controllers\Controller;
use App\Models\Inventario\Marca;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;

class MarcaController extends Controller
{
    public function index()
    {
        $marcas = Marca::with('creado_por', 'actualizado_por','eliminado_por')->latest()->get();
        return Inertia::render('plataforma/inventario/marcas/Index', [
            'marcas' => $marcas,
            'deletedCount' => Marca::onlyTrashed()->count()
        ]);
    }

    public function trash()
    {
        $marcas = Marca::with('eliminado_por')->onlyTrashed()->latest()->get();
        return Inertia::render('plataforma/inventario/marcas/Trash', [
            'marcas' => $marcas,
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'nombre' => 'required|string|max:255|unique:marcas,nombre,NULL,id,deleted_at,NULL',
            'descripcion' => 'nullable|string|max:255',
            'logo' => 'nullable|image|max:2048',
        ]);

        try {
            $marca = new Marca();
            $marca->nombre = $request->nombre;
            $marca->descripcion = $request->descripcion;
            $marca->esta_activo = true;
            $marca->created_by = Auth::id();
            
            if ($request->hasFile('logo')) {
                $file = $request->file('logo');
                $nombreImagen = Str::slug($request->nombre) . '-' . time() . '.' . $file->getClientOriginalExtension();
                $path = $file->storeAs('images/marcas', $nombreImagen, 'public');
                $marca->logo = $nombreImagen;
            }
            $marca->save(); 
            return redirect()->route('marcas.index')->with('success', 'Marca creada exitosamente');
        } catch (\Exception $e) {
            return redirect()->back()->with('error', 'Error al crear la marca: ' . $e->getMessage());
        }
    }

    public function update(Request $request, Marca $marca)
    {
        $request->validate([
            'nombre' => 'required|string|max:255|unique:marcas,nombre,' . $marca->id . ',id,deleted_at,NULL',
            'descripcion' => 'nullable|string|max:255',
            'logo' => 'nullable|image|max:2048',
        ]);

        try {
            $marca->nombre = $request->nombre;
            $marca->descripcion = $request->descripcion;
            $marca->updated_by = Auth::id();

            if ($request->hasFile('logo')) {
                if ($marca->logo && Storage::disk('public')->exists($marca->logo)) {
                    Storage::disk('public')->delete($marca->logo);
                }
                
                $file = $request->file('logo');
                $nombreImagen = Str::slug($request->nombre) . '-' . time() . '.' . $file->getClientOriginalExtension();
                $path = $file->storeAs('images/marcas', $nombreImagen, 'public');
                $marca->logo = $nombreImagen;
            }
            $marca->save();
            return redirect()->route('marcas.index')->with('success', 'Marca actualizada correctamente');
        } catch (\Exception $e) {
            return redirect()->back()->with('error', 'Error al actualizar: ' . $e->getMessage());
        }
    }

    public function updateStatus(Request $request, Marca $marca)
    {
        $nuevoEstado = !$marca->esta_activo;
        $marca->update([
            'esta_activo' => $nuevoEstado, 
            'updated_by' => Auth::id()
        ]);

        return redirect()->back()->with('success', $nuevoEstado ? 'Marca "'.$marca->nombre.'" habilitada correctamente.' : 'Marca "'.$marca->nombre.'" deshabilitada correctamente.');
    }

    public function delete(Marca $marca)
    {
        if ($marca->productos()->count() > 0) {
            return redirect()->back()->with('error', 'No se puede eliminar la marca porque tiene productos asociados.');
        }

        $marca->deleted_by = Auth::id();
        $marca->delete(); 

        return redirect()->route('marcas.index')->with('success', 'Marca enviada a la papelera');
    }

    public function restore($id)
    {
        $marca = Marca::onlyTrashed()->findOrFail($id);
        
        $marca->deleted_by = null;
        $marca->esta_activo = true;
        $marca->restore(); 

        return redirect()->route('marcas.trash')->with('success', 'Marca restaurada');
    }

    public function forceDelete($id)
    {
        $marca = Marca::onlyTrashed()->findOrFail($id);
        
        if ($marca->logo && Storage::disk('public')->exists($marca->logo)) {
            Storage::disk('public')->delete($marca->logo);
        }

        $marca->deleted_by = Auth::id();
        $marca->forceDelete();
        
        return redirect()->route('marcas.trash')->with('success', 'Marca eliminada permanentemente');
    }
}