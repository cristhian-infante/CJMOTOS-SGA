<?php

namespace App\Http\Controllers\Inventario;

use App\Http\Controllers\Controller;
use App\Models\Inventario\Producto;
use Illuminate\Http\Request;
use App\Models\Inventario\Categoria;
use App\Models\Inventario\Marca;
use Inertia\Inertia;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use App\Models\Inventario\ProductoEspecificacion;
use App\Models\General\Sucursal;
use App\Models\Inventario\Lote;
use Illuminate\Support\Facades\DB;
use App\Models\Inventario\Kardex;

class ProductoController extends Controller
{

    public function index()
    {
        $user = Auth::user();
        $puedeVerTodo = $user->can('productos.view');
        $sucursalId = $user->sucursal_id;
        
        // Obtener todos los productos
        $productos = Producto::with([
            'categoria:id,nombre',
            'marca:id,nombre',
            'creado_por:id,nombres,apellidos,username',
            'actualizado_por:id,nombres,apellidos,username'
        ])->get();
        
        foreach ($productos as $producto) {
            // Obtener el último stock por sucursal desde kardex
            $ultimoKardex = Kardex::where('producto_id', $producto->id)
                ->where('sucursal_id', $sucursalId)
                ->orderBy('created_at', 'desc')
                ->first();
            
            $producto->stock_actual = $ultimoKardex ? (int)$ultimoKardex->stock_nuevo : 0;
            
            // También guardar el stock anterior para depuración
            $producto->stock_kardex = $producto->stock_actual;
            
            // Mantener los campos originales para no romper la vista
            if ($producto->es_vehiculo) {
                $producto->cantidad_vehiculos = $producto->stock_actual;
            } else {
                $producto->cantidad_repuestos_total = $producto->stock_actual;
            }
        }
        
        // Filtrar productos sin stock si no puede ver todo
        if (!$puedeVerTodo) {
            $productos = $productos->filter(fn($p) => $p->stock_actual > 0);
        }
        
        return Inertia::render('plataforma/inventario/productos/Index',[
            'productos' => $productos->values(),
            'deletedCount' => Producto::onlyTrashed()->count(),
        ]);
    }

    public function show($codigo_barras)
    {
        $user = Auth::user();
        
        // 1. Producto con sus relaciones básicas
        $producto = Producto::where('codigo_barras', $codigo_barras)
            ->with([
                'categoria',
                'marca',
                'especificaciones',
                'creado_por',
                'actualizado_por'
            ])
            ->firstOrFail();
        
        // 2. Obtener todas las sucursales con stock de este producto
        $sucursales = Sucursal::where('esta_activo', true)->get(['id', 'nombre']);
        
        $stockPorSucursal = [];
        
        foreach ($sucursales as $sucursal) {
            if ($producto->es_vehiculo) {
                // Para vehículos: contar unidades disponibles en cada sucursal
                $stock = $producto->unidadesFisicas()
                    ->where('estado_stock', 'disponible')
                    ->whereHas('lpnContenidos.contenedorLpn', function($q) use ($sucursal) {
                        $q->where('sucursal_id', $sucursal->id);
                    })
                    ->count();
            } else {
                // Para repuestos: sumar cantidades de LPNs
                $stock = $producto->lpnContenidos()
                    ->whereHas('contenedorLpn', function($q) use ($sucursal) {
                        $q->where('sucursal_id', $sucursal->id)
                        ->where('estado', 'CON_STOCK');
                    })
                    ->sum('cantidad');
            }
            
            $stockPorSucursal[] = [
                'id' => $sucursal->id,
                'nombre' => $sucursal->nombre,
                'stock' => $stock
            ];
        }
        
        // 3. Obtener todas las unidades con sus detalles (para el modal)
        $unidades = [];
        
        if ($producto->es_vehiculo) {
            $unidades = $producto->unidadesFisicas()
                ->where('estado_stock', 'disponible')
                ->with([
                    'lote',
                    'lpnContenidos.contenedorLpn' => function($q) {
                        $q->with(['sucursal', 'ubicacion']);
                    }
                ])
                ->get()
                ->map(function($unidad) {
                    $lpn = $unidad->lpnContenidos->first()?->contenedorLpn;
                    return [
                        'id' => $unidad->id,
                        'chasis' => $unidad->nro_serie_chasis,
                        'motor' => $unidad->nro_motor,
                        'color' => $unidad->color_nombre,
                        'lpn' => $lpn?->codigo_lpn,
                        'ubicacion' => $lpn?->ubicacion?->codigo_barras,
                        'sucursal_id' => $lpn?->sucursal_id,
                        'sucursal_nombre' => $lpn?->sucursal?->nombre,
                        'lote' => $unidad->lote?->numero_lote,
                    ];
                });
        } else {
            // Para repuestos, agrupar por LPN
            $unidades = $producto->lpnContenidos()
                ->with([
                    'contenedorLpn' => function($q) {
                        $q->with(['sucursal', 'ubicacion']);
                    },
                    'lote'
                ])
                ->get()
                ->map(function($contenido) {
                    $lpn = $contenido->contenedorLpn;
                    return [
                        'id' => $contenido->id,
                        'lpn' => $lpn?->codigo_lpn,
                        'ubicacion' => $lpn?->ubicacion?->codigo_barras,
                        'sucursal_id' => $lpn?->sucursal_id,
                        'sucursal_nombre' => $lpn?->sucursal?->nombre,
                        'cantidad' => $contenido->cantidad,
                        'lote' => $contenido->lote?->numero_lote,
                    ];
                });
        }
        
        // 4. Resumen simple
        $resumen = [
            'stock_total' => $producto->es_vehiculo 
                ? $producto->unidadesFisicas()->where('estado_stock', 'disponible')->count()
                : $producto->lpnContenidos()->sum('cantidad'),
            'total_sucursales_con_stock' => collect($stockPorSucursal)->where('stock', '>', 0)->count(),
            'total_unidades_registradas' => $producto->es_vehiculo
                ? $producto->unidadesFisicas()->count()
                : $producto->lpnContenidos()->count(),
        ];
        
        return Inertia::render('plataforma/inventario/productos/show', [
            'producto' => $producto,
            'resumen' => $resumen,
            'sucursales' => $stockPorSucursal,
            'unidades' => $unidades,
            'sucursal_actual_id' => $user->sucursal_id,
        ]);
    }

    public function create()
    {
        $categorias = Categoria::where('esta_activo', true)->orderBy('nombre')->get();
        $marcas = Marca::where('esta_activo', true)->orderBy('nombre')->get();
        
        return Inertia::render('plataforma/inventario/productos/PageProductos', [
            'categorias' => $categorias,
            'marcas' => $marcas,
        ]);
    }

    public function edit($producto)
    {
        $producto = Producto::with(['categoria', 'marca', 'especificaciones'])
            ->where('slug', $producto)
            ->firstOrFail();
        
        $categorias = Categoria::where('esta_activo', true)->orderBy('nombre')->get();
        $marcas = Marca::where('esta_activo', true)->orderBy('nombre')->get();
        
        return Inertia::render('plataforma/inventario/productos/PageProductos', [
            'producto' => $producto,
            'categorias' => $categorias,
            'marcas' => $marcas,
        ]);
    }

     public function store(Request $request)
    {
        $validated = $request->validate([
            'codigo_sku' => 'required|string|unique:productos,codigo_sku',
            'codigo_barras' => 'nullable|string|unique:productos,codigo_barras',
            'nombre' => 'required|string|max:200',
            'descripcion_corta' => 'nullable|string',
            'descripcion_detallada' => 'nullable|string',
            'categoria_id' => 'required|exists:categorias,id',
            'marca_id' => 'required|exists:marcas,id',
            'porcentaje_igv' => 'nullable|numeric',
            'unidad_medida' => 'required|in:unidad,par,set,caja,litro,galon',
            'stock_minimo_alerta' => 'nullable|integer',
            'es_vehiculo' => 'boolean',
            'maneja_lote' => 'boolean',
            'imagen_principal' => 'nullable|image|max:2048',
        ]);

        $validated['slug'] = Str::slug($validated['nombre']);
        $validated['esta_activo'] = true;
        $validated['created_by'] = auth()->id();

        // Manejar imagen
        if ($request->hasFile('imagen_principal')) {
            $categoria = Categoria::find($validated['categoria_id']);
            $folder = $this->getImageFolder($categoria->nombre);
            $path = $request->file('imagen_principal')->store($folder, 'public');
            $validated['imagen_principal'] = basename($path);
        }

        $producto = Producto::create($validated);

        // Crear ficha técnica si es vehículo
        if ($request->boolean('es_vehiculo')) {
            $especificacionData = $request->only([
                'tipo_vehiculo', 'cilindraje', 'ciclo_motor', 'tipo_motor', 'nro_valvulas',
                'potencia_maxima', 'torque_maximo', 'alimentacion', 'sistema_refrigeracion',
                'sistema_encendido', 'tipo_transmision', 'transmision_detalle', 'transmision_final',
                'tipo_traccion', 'tipo_clutch', 'tipo_chasis', 'suspension_delantera', 'suspension_trasera',
                'freno_delantero_tipo', 'freno_trasero_tipo', 'tecnologia_frenado', 'medida_neumatico_delantero',
                'medida_neumatico_trasero', 'tipo_rin', 'peso_seco_kg', 'capacidad_tanque_galones',
                'capacidad_carga_kg', 'dimensiones_largo_ancho_alto', 'distancia_suelo_mm', 'anio_fabricacion_modelo',
                'norma_emisiones', 'posicion_manejo', 'tipo_iluminacion', 'tipo_tablero', 'extras_equipamiento',
                'material_construccion', 'nro_parte_fabricante', 'modelos_compatibles', 'origen_pais'
            ]);
            
            $especificacionData['producto_id'] = $producto->id;
            ProductoEspecificacion::create($especificacionData);
        }

        return redirect()->route('productos.index')->with('success', 'Producto creado exitosamente');
    }

   public function update(Request $request, $id)
    {
        $producto = Producto::findOrFail($id);
        
        // Guardar la imagen actual ANTES de la validación
        $imagenActual = $producto->imagen_principal;
        
        $validated = $request->validate([
            'codigo_sku' => 'required|string|unique:productos,codigo_sku,' . $id,
            'codigo_barras' => 'nullable|string|unique:productos,codigo_barras,' . $id,
            'nombre' => 'required|string|max:200',
            'descripcion_corta' => 'nullable|string',
            'descripcion_detallada' => 'nullable|string',
            'categoria_id' => 'required|exists:categorias,id',
            'marca_id' => 'required|exists:marcas,id',
            'porcentaje_igv' => 'nullable|numeric',
            'unidad_medida' => 'required|in:unidad,par,set,caja,litro,galon',
            'stock_minimo_alerta' => 'nullable|integer',
            'es_vehiculo' => 'boolean',
            'maneja_lote' => 'boolean',
            'imagen_principal' => 'nullable|image|max:2048', // No es requerido
        ]);

        $validated['slug'] = Str::slug($validated['nombre']);
        $validated['updated_by'] = auth()->id();

        // ✅ Manejar imagen: SOLO si se sube una nueva
        if ($request->hasFile('imagen_principal')) {
            // Eliminar imagen anterior si existe
            if ($imagenActual) {
                $oldFolder = $this->getImageFolder($producto->categoria->nombre ?? 'Default');
                Storage::disk('public')->delete($oldFolder . '/' . $imagenActual);
            }
            
            $categoria = Categoria::find($validated['categoria_id']);
            $folder = $this->getImageFolder($categoria->nombre);
            $path = $request->file('imagen_principal')->store($folder, 'public');
            $validated['imagen_principal'] = basename($path);
        } else {
            // ✅ No modificar la imagen existente
            unset($validated['imagen_principal']);
        }

        $producto->update($validated);

        // Actualizar o crear ficha técnica
        if ($request->boolean('es_vehiculo')) {
            $especificacionData = $request->only([
                'tipo_vehiculo', 'cilindraje', 'ciclo_motor', 'tipo_motor', 'nro_valvulas',
                'potencia_maxima', 'torque_maximo', 'alimentacion', 'sistema_refrigeracion',
                'sistema_encendido', 'tipo_transmision', 'transmision_detalle', 'transmision_final',
                'tipo_traccion', 'tipo_clutch', 'tipo_chasis', 'suspension_delantera', 'suspension_trasera',
                'freno_delantero_tipo', 'freno_trasero_tipo', 'tecnologia_frenado', 'medida_neumatico_delantero',
                'medida_neumatico_trasero', 'tipo_rin', 'peso_seco_kg', 'capacidad_tanque_galones',
                'capacidad_carga_kg', 'dimensiones_largo_ancho_alto', 'distancia_suelo_mm', 'anio_fabricacion_modelo',
                'norma_emisiones', 'posicion_manejo', 'tipo_iluminacion', 'tipo_tablero', 'extras_equipamiento',
                'material_construccion', 'nro_parte_fabricante', 'modelos_compatibles', 'origen_pais'
            ]);
            
            ProductoEspecificacion::updateOrCreate(
                ['producto_id' => $producto->id],
                $especificacionData
            );
        } else {
            // Si ya no es vehículo, eliminar la ficha técnica
            ProductoEspecificacion::where('producto_id', $producto->id)->delete();
        }

        return redirect()->route('productos.index')->with('success', 'Producto actualizado exitosamente');
    }

    private function getImageFolder($categoriaNombre)
    {
        $folders = [
            'Motos' => 'images/products/motos',
            'Scooters' => 'images/products/scooters',
            'Repuestos' => 'images/products/repuestos',
            'Accesorios' => 'images/products/accesorios',
            'Lubricantes' => 'images/products/lubricantes',
            'Baterias' => 'images/products/baterias',
            'Filtros' => 'images/products/filtros',
        ];
        
        return $folders[$categoriaNombre] ?? 'images/products/default';
    }

    public function updateStatus(Request $request, Producto $producto)
    {
        $nuevoEstado = !$producto->esta_activo;
        $message = $nuevoEstado 
            ? 'Producto marcado como activo exitosamente' 
            : 'Producto marcado como inactivo exitosamente';
            
        $producto->update([
            'esta_activo' => $nuevoEstado,
            'updated_by' => Auth::id(),
        ]);
        
        return redirect()->back()->with('success', $message);
    }

    public function delete(Producto $producto)
    {
        if ($producto->unidadesFisicas()->count() > 0) {
            return redirect()->back()->with('error', 'No se puede eliminar el producto porque aun cuenta con stock.');
        }elseif($producto->lpnContenidos()->count() > 0) {
            return redirect()->back()->with('error', 'No se puede eliminar el producto porque cuenta con stock.');
        }
        $producto->deleted_by = Auth::id();
        $producto->delete();
        return redirect()->route('productos.index')->with('success', 'Producto eliminado exitosamente');
    }

    public function trash()
    {
        $productos = Producto::with('eliminado_por','categoria:id,nombre')->onlyTrashed()->latest()->get();
        return Inertia::render('plataforma/inventario/productos/Trash', [
            'productos' => $productos,
        ]);
    }

    public function restore($id)
    {
        $producto = Producto::onlyTrashed()->findOrFail($id);
        $producto->deleted_by = null;
        $producto->restore();
        return redirect()->route('productos.trash')->with('success', 'Producto restaurado exitosamente');
    }

    public function forceDelete($id)
    {
        $producto = Producto::onlyTrashed()->findOrFail($id);
        $producto->forceDelete();
        return redirect()->route('productos.trash')->with('success', 'Producto eliminado permanentemente');
    }
}