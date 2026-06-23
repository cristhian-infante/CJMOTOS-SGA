<?php

namespace App\Http\Controllers\Inventario;

use App\Http\Controllers\Controller;
use App\Models\Inventario\UnidadFisica;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use App\Models\Logistica\DetalleTransferencia;

class UnidadFisicaController extends Controller
{
   
  public function index()
    {
        $user = Auth::user();

        // Permiso para ver todas las sucursales
        $puedeVerTodo = $user->can('unidades-fisicas.view-all');

        $sucursalId = $user->sucursal_id;

        $query = UnidadFisica::with([
            'producto.marca',
            'producto.categoria',
            'producto.especificaciones',
            'lote',
            'lpnContenidos.contenedorLpn.sucursal',
            'orden_compra.sucursal_destino',
            'creado_por',
            'actualizado_por',
            'eliminado_por',
            'motivo_cancelacion'
        ]);

        // Si no tiene permiso global, solo ve las unidades de su sucursal
        if (!$puedeVerTodo) {
            $query->whereHas('lpnContenidos.contenedorLpn', function ($q) use ($sucursalId) {
                $q->where('sucursal_id', $sucursalId);
            });
        }

        $unidades_fisicas = $query->get();

        // Estadísticas
            $enTransito = $unidades_fisicas->filter(function ($unidad) {

            if ($unidad->lpnContenidos->isEmpty()) {
                return false;
            }

            $lpn = $unidad->lpnContenidos->first()->contenedorLpn;

            return $lpn && $lpn->estado === 'EN_TRANSITO';
        })->count();

        $disponibles = $unidades_fisicas->filter(function ($unidad) {

            if ($unidad->estado_stock !== 'disponible') {
                return false;
            }

            if ($unidad->lpnContenidos->isEmpty()) {
                return true;
            }

            $lpn = $unidad->lpnContenidos->first()->contenedorLpn;

            return !$lpn || $lpn->estado !== 'EN_TRANSITO';
        })->count();
        $pendientesRecepcion = 0;

        if (!$puedeVerTodo) {

            $pendientesRecepcion = DetalleTransferencia::whereHas('transferencia', function ($q) use ($sucursalId) {
                $q->where('sucursal_sin_stock_id', $sucursalId)
                ->whereIn('estado', [
                    'cargado',
                    'en_ruta',
                    'en_recepcion',
                ]);
            })->sum('cantidad');
        }
        $stats = [
            'total' => $unidades_fisicas->count(),
            'disponibles' => $disponibles,
            'vendidas' => $unidades_fisicas->where('estado_stock', 'vendido')->count(),
            'en_transito' => $enTransito,
            'pendientes_recepcion' => $pendientesRecepcion,
            'separadas' => $unidades_fisicas->where('estado_stock', 'separado')->count(),
            'defectuosas' => $unidades_fisicas->where('estado_stock', 'defectuoso')->count(),
            'pendientes' => $unidades_fisicas->where('estado_stock', 'pendiente')->count(),
        ];

        // Unidades por sucursal
        $unidades_por_sucursal = [];

        foreach ($unidades_fisicas as $unidad) {
            $sucursalNombre = 'Sin Asignar';

            // Prioridad 1: Estado de la unidad
            if ($unidad->lpnContenidos->isNotEmpty()) {

                $lpn = $unidad->lpnContenidos->first()->contenedorLpn;

                if ($lpn && $lpn->estado === 'EN_TRANSITO') {
                    $sucursalNombre = 'En Tránsito';
                } elseif ($lpn && $lpn->sucursal) {
                    $sucursalNombre = $lpn->sucursal->nombre;
                }
            }
            // Prioridad 2: Ubicación actual mediante LPN
            elseif ($unidad->lpnContenidos->isNotEmpty()) {
                $lpn = $unidad->lpnContenidos->first()->contenedorLpn;

                if ($lpn && $lpn->sucursal) {
                    $sucursalNombre = $lpn->sucursal->nombre;
                } elseif ($lpn && $lpn->estado === 'EN_TRANSITO') {
                    $sucursalNombre = 'En Tránsito (LPN)';
                } else {
                    $sucursalNombre = 'En Logística';
                }
            }
            // Prioridad 3: Sucursal destino de la compra
            elseif (
                $unidad->orden_compra &&
                $unidad->orden_compra->sucursal_destino
            ) {
                $sucursalNombre = $unidad->orden_compra->sucursal_destino->nombre . ' (Stock Inicial)';
            }

            if (!isset($unidades_por_sucursal[$sucursalNombre])) {
                $unidades_por_sucursal[$sucursalNombre] = 0;
            }

            $unidades_por_sucursal[$sucursalNombre]++;
        }

        ksort($unidades_por_sucursal);

        return Inertia::render(
            'plataforma/inventario/unidades-fisicas/index',
            [
                'unidades_fisicas' => $unidades_fisicas,
                'stats' => $stats,
                'unidades_por_sucursal' => $unidades_por_sucursal,
            ]
        );
    }
}