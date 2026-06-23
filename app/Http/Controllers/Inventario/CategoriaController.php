<?php

namespace App\Http\Controllers\Inventario;

use App\Http\Controllers\Controller;
use App\Models\Inventario\Categoria;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;


class CategoriaController extends Controller
{
    public function index()
    {
        $categorias = Categoria::query()
            ->with([
                'creado_por:id,nombres,username', 
                'actualizado_por:id,nombres,username'
            ])
            ->withCount('productos')
            ->get();

       // dd($categorias);
        return Inertia::render('plataforma/inventario/categorias/index', [
            'categorias' => $categorias,
            'deletedCount' => Categoria::onlyTrashed()->count(),
        ]);
    }


    public function trash()
    {
        $categorias = Categoria::onlyTrashed()->with('eliminado_por:id,nombres,username')->latest()->get();
        //dd($sucursales);
        return Inertia::render('plataforma/inventario/categorias/trash', [
            'categorias' => $categorias,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nombre' => 'required|string|max:200|unique:categorias,nombre',
            'descripcion' => 'nullable|string',
        ]);

        $categoria = Categoria::create([
            'nombre' => $validated['nombre'],
            'descripcion' => $validated['descripcion'],
            'esta_activo' => true,
            'created_by' => Auth::id(),
        ]);

        return redirect()->back()->with('success', "Categoría {$categoria->nombre} creada con éxito.");
    }

    public function update(Request $request, Categoria $categoria)
    {
        $validated = $request->validate([
            'nombre' => [
                'required',
                'string',
                'max:200',
                Rule::unique('categorias')->ignore($categoria->id),
            ],
            'descripcion' => 'nullable|string',
        ]);

        $categoria->update([
            'nombre' => $validated['nombre'],
            'descripcion' => $validated['descripcion'],
            'updated_by' => Auth::id(),
        ]);

        return redirect()->back()->with('success', "Categoría {$categoria->nombre} actualizada.");
    }
    
    public function updateStatus(Request $request, Categoria $categoria)
    {
        $nuevoEstado = !$categoria->esta_activo;
        $categoria->update(['esta_activo' => $nuevoEstado, 'updated_by' => Auth::id()]);
        $categoria->save();

        return redirect()->back()->with('success', $nuevoEstado ? 'Categoría "'.$categoria->nombre.'" habilitada correctamente.' : 'Categoría "'.$categoria->nombre.'" deshabilitada correctamente.');
    }

    public function delete(Request $request, Categoria $categoria)
    {
        if ($categoria->productos_count > 0) {
            return redirect()->back()->with('error', 'No se puede eliminar una categoría con productos vinculados.');
        }
        $categoria->deleted_by = Auth::id();
        $categoria->save(); // Persiste el deleted_by
        $categoria->delete(); // Ejecuta el Soft Delete
        return redirect()->back()->with('success', 'Categoría "'.$categoria->nombre.'" movida a la papelera correctamente, ahora podra ser restaurada cuando lo desee.');
    }

  

    public function restore($id)
    {
        $categoria = Categoria::onlyTrashed()->findOrFail($id);
        $categoria->restore();
        $categoria->update(['deleted_by' => null]);
        $categoria->update(['esta_activo' => true]);

        return redirect()->back()->with('success', 'Categoría "'.$categoria->nombre.'" restaurada correctamente, ahora podra ser utilizada nuevamente.');
    }

    public function forceDelete($id)
    {
        $categoria = Categoria::onlyTrashed()->findOrFail($id);
        $categoria->forceDelete();

        return redirect()->back()->with('success', 'Categoría "'.$categoria->nombre.'" eliminada permanentemente, no podra ser restaurada.');
    }
}