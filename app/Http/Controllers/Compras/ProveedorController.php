<?php

namespace App\Http\Controllers\Compras;

use App\Http\Controllers\Controller;
use App\Models\Compras\Proveedor;
use App\Models\General\Sucursal;
use App\Models\Inventario\Marca;
use App\Models\Inventario\Categoria;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class ProveedorController extends Controller
{
    /**
     * Muestra la lista principal de proveedores.
     */
    public function index()
    {
        $proveedores = Proveedor::with(['creado_por', 'actualizado_por', 'eliminado_por'])
            ->latest()
            ->get();
        //dd($proveedores);
        return Inertia::render('plataforma/personas/proveedores/Index', [
            'proveedores' => $proveedores,
            'deletedCount' => Proveedor::onlyTrashed()->count()
        ]);
    }

    /**
     * Muestra los proveedores eliminados (Papelera).
     */
    public function trash()
    {
        $proveedores = Proveedor::with('eliminado_por')
            ->onlyTrashed()
            ->latest()
            ->get();

        return Inertia::render('plataforma/personas/proveedores/Trash', [
            'proveedores' => $proveedores,
        ]);
    }

    /**
     * Muestra el formulario para crear un nuevo proveedor.
     */
    public function create()
    {
        return Inertia::render('plataforma/personas/proveedores/views/FormularioProveedor', [
            'marcas' => Marca::where('esta_activo', true)->get(['id', 'nombre']),
            'categorias' => Categoria::where('esta_activo', true)->get(['id', 'nombre']),
            'sucursales' => Sucursal::where('esta_activo', true)->get(['id', 'nombre']),
        ]);
    }

    /**
     * Muestra el formulario de edición con datos precargados.
     */
    public function edit(Proveedor $proveedor)
    {
        $marcasDetalle = !empty($proveedor->marcas_suministradas_ids) 
        ? Marca::whereIn('id', $proveedor->marcas_suministradas_ids)->get(['id', 'nombre'])
        : collect();
    
        $categoriasDetalle = !empty($proveedor->categorias_suministradas_ids) 
            ? Categoria::whereIn('id', $proveedor->categorias_suministradas_ids)->get(['id', 'nombre'])
            : collect();
        
        $sucursalesDetalle = !empty($proveedor->sucursales_cobertura_ids) 
            ? Sucursal::whereIn('id', $proveedor->sucursales_cobertura_ids)->get(['id', 'nombre'])
            : collect();
        
        // Asignar las relaciones al proveedor
        $proveedor->setRelation('marcas', $marcasDetalle);
        $proveedor->setRelation('categorias', $categoriasDetalle);
        $proveedor->setRelation('sucursales', $sucursalesDetalle);
        
        // Formatear fechas para el input date
        if ($proveedor->fecha_ultima_auditoria_calidad) {
            $proveedor->fecha_ultima_auditoria_calidad = date('Y-m-d', strtotime($proveedor->fecha_ultima_auditoria_calidad));
        }
        
        if ($proveedor->fecha_certificacion_iso) {
            $proveedor->fecha_certificacion_iso = date('Y-m-d', strtotime($proveedor->fecha_certificacion_iso));
        }
        
        // IMPORTANTE: Elimina el return response()->json() que está causando el error
        return Inertia::render('plataforma/personas/proveedores/views/FormularioProveedor', [
            'proveedor' => $proveedor,
            'marcas' => Marca::where('esta_activo', true)->get(['id', 'nombre']),
            'categorias' => Categoria::where('esta_activo', true)->get(['id', 'nombre']),
            'sucursales' => Sucursal::where('esta_activo', true)->get(['id', 'nombre']),
        ]);
    }

    public function show(Proveedor $proveedor)
    {
        // Cargamos todas las relaciones necesarias para la ficha completa
        $proveedor->load([            
            'creado_por:id,username,email',
            'actualizado_por:id,username,email',
            'eliminado_por:id,username,email'
        ]);
        $proveedor->marcas = $proveedor->marcas_detalle;
        $proveedor->categorias = $proveedor->categorias_detalle;
        $proveedor->sucursales = $proveedor->sucursales_detalle;
        return Inertia::render('plataforma/personas/proveedores/views/DetalleProveedor', [
            'proveedor' => $proveedor,
        ]);
    }

    /**
     * Almacena un nuevo proveedor y sus relaciones.
     */
    public function store(Request $request)
    {
        $request->validate([
            // Información Legal e Identidad
            'ruc' => 'required|string|size:11|unique:proveedores,ruc',
            'razon_social' => 'required|string|max:255',
            'nombre_comercial' => 'nullable|string|max:255',
            'tipo_persona' => 'required|in:natural,juridica',
            'representante_legal' => 'nullable|string|max:255',
            'codigo_contribuyente' => 'nullable|string|max:50',
            'clasificacion' => 'nullable|string|in:local,nacional,internacional',
            'pais_origen' => 'nullable|string|max:100',
            
            // Datos de contacto
            'contacto_nombre' => 'nullable|string|max:255',
            'correo' => 'nullable|email|max:255',
            'telefono' => 'nullable|string|max:20',
            'whatsapp' => 'nullable|string|max:20',
            'direccion' => 'nullable|string|max:500',
            'web' => 'nullable|url|max:255',
            
            // Condiciones Comerciales
            'moneda_contrato' => 'required|in:PEN,USD,CNY,EUR',
            'condicion_pago' => 'required|in:contado,credito,mixto',
            'plazo_credito_dias' => 'nullable|integer|min:0',
            'descuento_volumen_porcentaje' => 'nullable|numeric|between:0,100',
            'ajuste_tipo_cambio' => 'boolean',
            
            // Datos bancarios
            'banco' => 'nullable|string|max:100',
            'numero_cuenta' => 'nullable|string|max:50',
            'tipo_cuenta' => 'nullable|in:corriente,ahorros',
            'cci' => 'nullable|string|max:50',
            
            // Importación
            'es_importador_directo' => 'boolean',
            'incoterm' => 'nullable|string|in:FOB,CIF,EXW,FCA,CPT',
            'codigo_aduanero' => 'nullable|string|max:50',
            'numero_partida_arancelaria' => 'nullable|string|max:50',
            'puerto_embarque' => 'nullable|string|max:100',
            'puerto_llegada' => 'nullable|string|max:100',
            'tiempo_entrega_dias' => 'nullable|integer|min:0',
            'stock_minimo_compra' => 'nullable|integer|min:0',
            
            // Perfil comercial
            'es_fabricante' => 'boolean',
            'es_distribuidor' => 'boolean',
            'certificacion_calidad' => 'boolean',
            'politica_devolucion_dias' => 'nullable|integer|min:0',
            'fecha_ultima_auditoria_calidad' => 'nullable|date',
            'fecha_certificacion_iso' => 'nullable|date',
            
            // Estado y observaciones
            'esta_activo' => 'boolean',
            'observaciones' => 'nullable|string',
            
            // Relaciones
            'marcas_ids' => 'nullable|array',
            'marcas_ids.*' => 'exists:marcas,id',
            'categorias_ids' => 'nullable|array',
            'categorias_ids.*' => 'exists:categorias,id',
            'sucursales_ids' => 'nullable|array',
            'sucursales_ids.*' => 'exists:sucursales,id',
        ]);

        try {
            DB::beginTransaction();

            $proveedor = new Proveedor();
            $proveedor->fill($request->all());
            
            // 🔥 GENERAR SLUG AUTOMÁTICAMENTE 🔥
            $slugBase = $request->razon_social . '-' . $request->ruc;
            $proveedor->slug = $this->generateUniqueSlug($slugBase);
            
            // Guardar relaciones en campos JSON
            $proveedor->marcas_suministradas_ids = $request->marcas_ids ?? [];
            $proveedor->categorias_suministradas_ids = $request->categorias_ids ?? [];
            $proveedor->sucursales_cobertura_ids = $request->sucursales_ids ?? [];
            
            $proveedor->created_by = Auth::id();
            $proveedor->esta_activo = $request->esta_activo ?? true;
            $proveedor->save();

            DB::commit();
            return redirect()->route('proveedores.index')->with('success', 'Proveedor registrado exitosamente.');
        } catch (\Exception $e) {
            DB::rollBack();
            return redirect()->back()->with('error', 'Error al crear el proveedor: ' . $e->getMessage())->withInput();
        }
    }


    private function generateUniqueSlug($slugBase, $ignoreId = null)
    {
        $slug = \Illuminate\Support\Str::slug($slugBase);
        $originalSlug = $slug;
        $counter = 1;
        
        // Construir la consulta base
        $query = Proveedor::where('slug', $slug);
        
        // Si estamos editando, ignorar el registro actual
        if ($ignoreId) {
            $query->where('id', '!=', $ignoreId);
        }
        
        // Si el slug ya existe, agregar un número incremental
        while ($query->exists()) {
            $slug = $originalSlug . '-' . $counter;
            $query = Proveedor::where('slug', $slug);
            if ($ignoreId) {
                $query->where('id', '!=', $ignoreId);
            }
            $counter++;
        }
        
        return $slug;
    }
    /**
     * Actualiza los datos del proveedor y sus asociaciones.
     */
    public function update(Request $request, $slug)
    {
        try {
            $proveedor = Proveedor::where('slug', $slug)->firstOrFail();
            
            // Validación
            $validated = $request->validate([
                'ruc' => ['required', 'string', 'size:11', Rule::unique('proveedores')->ignore($proveedor->id)],
                'razon_social' => 'required|string|max:255',
                'nombre_comercial' => 'nullable|string|max:255',
                'tipo_persona' => 'required|in:natural,juridica',
                'representante_legal' => 'nullable|string|max:255',
                'codigo_contribuyente' => 'nullable|string|max:50',
                'clasificacion' => 'nullable|string|in:local,nacional,internacional',
                'pais_origen' => 'nullable|string|max:100',
                'contacto_nombre' => 'nullable|string|max:255',
                'correo' => 'nullable|email|max:255',
                'telefono' => 'nullable|string|max:20',
                'whatsapp' => 'nullable|string|max:20',
                'direccion' => 'nullable|string|max:500',
                'web' => 'nullable|string|max:255',
                'moneda_contrato' => 'required|in:PEN,USD,CNY,EUR',
                'condicion_pago' => 'required|in:contado,credito,mixto',
                'plazo_credito_dias' => 'nullable|integer|min:0',
                'descuento_volumen_porcentaje' => 'nullable|numeric|between:0,100',
                'ajuste_tipo_cambio' => 'boolean',
                'banco' => 'nullable|string|max:100',
                'numero_cuenta' => 'nullable|string|max:50',
                'tipo_cuenta' => 'nullable|in:corriente,ahorros',
                'cci' => 'nullable|string|max:50',
                'es_importador_directo' => 'boolean',
                'incoterm' => 'nullable|string|in:FOB,CIF,EXW,FCA,CPT',
                'codigo_aduanero' => 'nullable|string|max:50',
                'numero_partida_arancelaria' => 'nullable|string|max:50',
                'puerto_embarque' => 'nullable|string|max:100',
                'puerto_llegada' => 'nullable|string|max:100',
                'tiempo_entrega_dias' => 'nullable|integer|min:0',
                'stock_minimo_compra' => 'nullable|integer|min:0',
                'es_fabricante' => 'boolean',
                'es_distribuidor' => 'boolean',
                'certificacion_calidad' => 'boolean',
                'politica_devolucion_dias' => 'nullable|integer|min:0',
                'fecha_ultima_auditoria_calidad' => 'nullable|date',
                'fecha_certificacion_iso' => 'nullable|date',
                'esta_activo' => 'boolean',
                'observaciones' => 'nullable|string',
                'marcas_ids' => 'nullable|array',
                'categorias_ids' => 'nullable|array',
                'sucursales_ids' => 'nullable|array',
            ]);
            
            DB::beginTransaction();
            
            // Preparar datos para actualizar
            $data = $request->except(['marcas_ids', 'categorias_ids', 'sucursales_ids', '_method']);
            
            // Actualizar campos
            $proveedor->fill($data);
            
            // Actualizar campos JSON
            $proveedor->marcas_suministradas_ids = $request->marcas_ids ?? [];
            $proveedor->categorias_suministradas_ids = $request->categorias_ids ?? [];
            $proveedor->sucursales_cobertura_ids = $request->sucursales_ids ?? [];
            
            $proveedor->updated_by = Auth::id();
            $proveedor->save();
            
            DB::commit();
            
            // 🔥 Enviar mensaje de éxito con Inertia
            return redirect()->back()->with([
                'success' => '✅ Proveedor actualizado correctamente.'
            ]);
            
        } catch (\Illuminate\Validation\ValidationException $e) {
            return redirect()->back()->withErrors($e->errors())->withInput();
            
        } catch (\Exception $e) {
            DB::rollBack();
            return redirect()->back()->with([
                'error' => '❌ Error al actualizar: ' . $e->getMessage()
            ])->withInput();
        }
    }

    /**
     * Cambia el estado (Activo/Inactivo) del proveedor.
     */
    public function updateStatus(Request $request, Proveedor $proveedor)
    {
        $nuevoEstado = !$proveedor->esta_activo;
        $proveedor->update([
            'esta_activo' => $nuevoEstado,
            'updated_by' => Auth::id()
        ]);

        $statusText = $nuevoEstado ? 'habilitado' : 'deshabilitado';
        return redirect()->back()->with('success', "Proveedor '{$proveedor->razon_social}' {$statusText} correctamente.");
    }

    /**
     * Mueve el proveedor a la papelera (Soft Delete).
     */
    public function delete(Proveedor $proveedor)
    {
        // Nota: Podrías añadir una validación aquí para evitar borrar si tiene deudas o compras pendientes
        $proveedor->deleted_by = Auth::id();
        $proveedor->save(); // Registramos quién lo borra antes de aplicar el soft delete
        $proveedor->delete();

        return redirect()->route('proveedores.index')->with('success', 'Proveedor enviado a la papelera.');
    }

    /**
     * Restaura un proveedor de la papelera.
     */
    public function restore($id)
    {
        $proveedor = Proveedor::onlyTrashed()->findOrFail($id);
        
        $proveedor->deleted_by = null;
        $proveedor->esta_activo = true;
        $proveedor->restore();

        return redirect()->route('proveedores.trash')->with('success', 'Proveedor restaurado y reactivado.');
    }

    /**
     * Elimina permanentemente un proveedor de la base de datos.
     */
    public function forceDelete($id)
    {
        $proveedor = Proveedor::onlyTrashed()->findOrFail($id);
        $comprasCount = $proveedor->compras()->count();
        
        if ($comprasCount > 0) {
            return redirect()->route('proveedores.trash')->with('error', 
                "No se puede eliminar permanentemente el proveedor '{$proveedor->razon_social}' porque tiene {$comprasCount} compra(s) asociada(s). " .
                "Primero debe eliminar o reasignar las compras."
            );
        }
        
        // No hay logos que borrar (se eliminó esa lógica de marcas), así que procedemos directo
        $proveedor->forceDelete();
        
        return redirect()->route('proveedores.trash')->with('success', 'Proveedor eliminado permanentemente.');
    }
}