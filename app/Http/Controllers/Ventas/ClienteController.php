<?php

namespace App\Http\Controllers\Ventas;

use App\Http\Controllers\Controller;
use App\Models\Ventas\Cliente;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;

class ClienteController extends Controller
{
    public function index()
    {
        $clientes = Cliente::with([
            'creado_por:id,username',
            'actualizado_por:id,username',
            'eliminado_por:id,username',
        ])->latest()->get();
        //dd($clientes);
        return Inertia::render('plataforma/personas/clientes/Index', [
            'clientes' => $clientes,
            'deletedCount' => Cliente::onlyTrashed()->count()
        ]);
    }


    public function store(Request $request)
    {
        // 1. VALIDACIÓN INTELIGENTE
        $request->validate([
            'tipo_documento'     => 'required|in:DNI,RUC,CE,PASAPORTE', 
            'numero_documento'   => 'required|string|max:15|unique:clientes,numero_documento',
            'nombre_razon_social'=> 'required|string|max:200',
            
            'apellido_paterno'   => 'required_unless:tipo_documento,RUC|nullable|string|max:100',
            'apellido_materno'   => 'required_unless:tipo_documento,RUC|nullable|string|max:100',
            
            'correo'             => 'nullable|email|max:255|unique:clientes,correo',
            'telefono'           => 'nullable|string|max:20',
            'direccion'          => 'nullable|string|max:255',
            'ciudad'             => 'nullable|string|max:255',
        ]);

        // 2. CREACIÓN DEL REGISTRO
        // Nota: No enviamos 'nombre_completo' porque la BD lo calcula sola.
        $cliente = Cliente::create([
            'tipo_documento'       => $request->tipo_documento,
            'numero_documento'     => $request->numero_documento,
            'nombre_razon_social'  => $request->nombre_razon_social,
            'apellido_paterno'     => $request->tipo_documento === 'RUC' ? null : $request->apellido_paterno,
            'apellido_materno'     => $request->tipo_documento === 'RUC' ? null : $request->apellido_materno,
            'correo'               => $request->correo,
            'telefono'             => $request->telefono,
            'direccion'            => $request->direccion,
            'ciudad'               => $request->ciudad,
            'created_by'           => Auth::id(), // Coincide con tu columna de auditoría
        ]);

        // 3. RESPUESTA
        // Aquí sí puedes usar $cliente->nombre_completo porque Laravel lo traerá calculado de la BD
        return redirect()->back()->with('success', 'Cliente "' . $cliente->nombre_completo . '" creado correctamente');
    }

    public function update(Request $request, Cliente $cliente)
    {
        // 1. VALIDACIÓN INTELIGENTE (Igual que en store)
        $request->validate([
            'tipo_documento'     => 'required|in:DNI,RUC,CE,PASAPORTE',
            
            // Debe ser único, excepto su propio registro
            'numero_documento'   => 'required|string|max:15|unique:clientes,numero_documento,' . $cliente->id,
            
            'nombre_razon_social'=> 'required|string|max:200',
            'apellido_paterno'   => 'required_unless:tipo_documento,RUC|nullable|string|max:100',
            'apellido_materno'   => 'required_unless:tipo_documento,RUC|nullable|string|max:100',
            'correo'             => 'nullable|email|max:255|unique:clientes,correo,' . $cliente->id,
            'telefono'           => 'nullable|string|max:20',
            'direccion'          => 'nullable|string|max:255',
            'ciudad'             => 'nullable|string|max:255',
        ]);

        // 2. ACTUALIZACIÓN
        // De nuevo, no enviamos nombre_completo
        $cliente->update([
            'tipo_documento'       => $request->tipo_documento,
            'numero_documento'     => $request->numero_documento,
            'nombre_razon_social'  => $request->nombre_razon_social,
            'apellido_paterno'     => $request->tipo_documento === 'RUC' ? null : $request->apellido_paterno,
            'apellido_materno'     => $request->tipo_documento === 'RUC' ? null : $request->apellido_materno,
            'correo'               => $request->correo,
            'telefono'             => $request->telefono,
            'direccion'            => $request->direccion,
            'ciudad'               => $request->ciudad,
            'updated_by'           => Auth::id(),
        ]);

        // 3. RESPUESTA
        // Laravel recálcula el nombre automáticamente
        return redirect()->back()->with('success', 'Cliente "' . $cliente->nombre_completo . '" actualizado correctamente');
    }


    public function updateStatus(Request $request, Cliente $cliente)
    {
        $nuevoEstado = !$cliente->esta_activo;
        $cliente->update(['esta_activo' => $nuevoEstado, 'updated_by' => Auth::id()]);
        $cliente->save();

        return redirect()->back()->with('success', $nuevoEstado ? 'El Cliente "'.$cliente->nombre_completo.'" ha sido habilitado correctamente.' : 'El Cliente "'.$cliente->nombre_completo.'" ha sido deshabilitado correctamente.');
    }

    Public function trash()
    {
        $clientes = Cliente::with([
            'creado_por:id,username',
            'actualizado_por:id,username',
            'eliminado_por:id,username',
        ])->onlyTrashed()->latest()->get();
        //dd($clientes);
        return Inertia::render('plataforma/personas/clientes/Trash', [
            'clientes' => $clientes,
            'deletedCount' => Cliente::onlyTrashed()->count()
        ]);
    }

    public function delete(Request $request, Cliente $cliente)
    {
        if ($cliente->venta > 0) {
            return redirect()->back()->with('error', 'No se puede eliminar un cliente con ventas registradas.');
        }
        $cliente->deleted_by = Auth::id();
        $cliente->save(); // Persiste el deleted_by
        
        $cliente->delete(); // Ejecuta el Soft Delete

        return redirect()->back()->with('success', 'Cliente "'.$cliente->nombre_completo.'" movido a la papelera correctamente, ahora podra ser restaurada cuando lo desee.');
    }

    public function restore($id)
    {
        $cliente = Cliente::onlyTrashed()->findOrFail($id);
        $cliente->restore();
        $cliente->update(['deleted_by' => null]);
        $cliente->update(['esta_activo' => true]);
        return redirect()->back()->with('success', 'Cliente "'.$cliente->nombre_completo.'" restaurado correctamente');
    }

    public function forceDelete($id)
    {
        $cliente = Cliente::onlyTrashed()->findOrFail($id);
        $cliente->forceDelete();
        return redirect()->back()->with('success', 'Cliente "'.$cliente->nombre_completo.'" eliminado permanentemente');
    }

    
}