<?php

namespace App\Http\Controllers\Logistica;

use App\Http\Controllers\Controller;
use App\Models\Logistica\ContenedorLpn;
use App\Models\Logistica\LpnTrazabilidad;
use Inertia\Inertia;
use Illuminate\Http\Request;

class LpnTrazabilidadController extends Controller
{
    public function index()
    {
        $trazabilidad = LpnTrazabilidad::with([
            'contenedorLpn.sucursal',
            'contenedorLpn.ubicacion',
            'sucursalOrigen',
            'sucursalDestino',
            'transferencia',
            'ubicacionOrigen',
            'ubicacionDestino',
            'creadoPor'
        ])->orderBy('created_at', 'desc')->paginate(20);

        return Inertia::render('plataforma/logistica/lpn-trazabilidad/index', [
            'trazabilidad' => $trazabilidad,
        ]);
    }

    public function show($lpn)
    {
        // Buscar el LPN por código primero
        $lpnModel = ContenedorLpn::where('codigo_lpn', $lpn)
            ->with('sucursal', 'ubicacion')
            ->firstOrFail();
        
        $historial = LpnTrazabilidad::where('contenedor_lpn_id', $lpnModel->id)
            ->with([
                'sucursalOrigen',
                'sucursalDestino',
                'transferencia',
                'ubicacionOrigen',
                'ubicacionDestino',
                'creadoPor'
            ])
            ->orderBy('created_at', 'asc')
            ->get();

        $unidadesActuales = $lpnModel->contenidos()->with([
            'unidadFisica',
            'producto.marca',
            'lote'
        ])->get();

        return Inertia::render('plataforma/logistica/lpn-trazabilidad/show', [
            'lpn' => $lpnModel,
            'historial' => $historial,
            'unidadesActuales' => $unidadesActuales,
        ]);
    }

    // Consultar por código LPN
    public function consultar(Request $request)
    {
        $request->validate([
            'codigo_lpn' => 'required|string|exists:contenedor_lpns,codigo_lpn',
        ]);

        $lpn = ContenedorLpn::where('codigo_lpn', $request->codigo_lpn)
            ->with('sucursal', 'ubicacion')
            ->first();

        // Redirigir a la ruta show con el modelo LPN
        return redirect()->route('consultar-lpn.show', $lpn);
    }

    public function exists(Request $request)
    {
        $request->validate([
            'codigo' => 'required|string|max:50'
        ]);
        
        $lpn = ContenedorLpn::where('codigo_lpn', $request->codigo)
            ->select('id', 'codigo_lpn', 'estado', 'sucursal_id')
            ->first();
        
        if ($lpn) {
            return response()->json([
                'success' => true,
                'exists' => true,
                'data' => [
                    'id' => $lpn->id,
                    'codigo_lpn' => $lpn->codigo_lpn,
                    'estado' => $lpn->estado,
                    'sucursal_id' => $lpn->sucursal_id,
                ]
            ]);
        }
        
        return response()->json([
            'success' => true,
            'exists' => false,
            'message' => 'LPN no encontrado'
        ]);
    }

    /**
     * API: Obtener información detallada de un LPN
     * GET /api/v1/lpn/{codigo}
     */
    public function apiShow($codigo)
    {
        $lpn = ContenedorLpn::where('codigo_lpn', $codigo)
            ->with([
                'sucursal',
                'ubicacion',
                'contenidos.unidadFisica',
                'contenidos.producto.marca'
            ])
            ->first();
        
        if (!$lpn) {
            return response()->json([
                'success' => false,
                'message' => 'LPN no encontrado'
            ], 404);
        }
        
        // Obtener historial de trazabilidad
        $historial = LpnTrazabilidad::where('contenedor_lpn_id', $lpn->id)
            ->with(['sucursalOrigen', 'sucursalDestino', 'creadoPor'])
            ->orderBy('created_at', 'desc')
            ->get();
        
        return response()->json([
            'success' => true,
            'data' => [
                'lpn' => $lpn,
                'historial' => $historial,
                'unidades_count' => $lpn->contenidos->count()
            ]
        ]);
    }

    /**
     * API: Buscar LPNs por código (autocompletado)
     * GET /api/v1/lpn/search/{term}
     */
    public function search($term)
    {
        $lpns = ContenedorLpn::where('codigo_lpn', 'LIKE', "%{$term}%")
            ->with('sucursal')
            ->limit(10)
            ->get()
            ->map(function ($lpn) {
                return [
                    'id' => $lpn->id,
                    'codigo_lpn' => $lpn->codigo_lpn,
                    'estado' => $lpn->estado,
                    'sucursal' => $lpn->sucursal?->nombre,
                ];
            });
        
        return response()->json([
            'success' => true,
            'data' => $lpns
        ]);
    }
}