<?php

namespace App\Http\Controllers\Logistica;

use App\Http\Controllers\Controller;
use App\Models\Logistica\ContenedorLpn;
use App\Models\General\Sucursal;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;


class ContenedorLpnController extends Controller
{
    public function index()
    {
        $user = Auth::user();
        $canViewAll = $user->can('contenedores-lpn.view');
        $sucursalId = $user->sucursal_id;

        $query = ContenedorLpn::with('sucursal','ubicacion','creado_por:id,nombres,apellidos,username');
        if (!$canViewAll) {
            $query->where('sucursal_id', $sucursalId);
        }
        $contenedores = $query->orderBy('id', 'desc')->get();
        
        $sucursales = Sucursal::where('esta_activo', true)
            ->orderBy('nombre', 'asc')
            ->select('id', 'nombre')
            ->get();
        //return response()->json($contenedores);
        return Inertia::render('plataforma/logistica/contenedores-lpn/index',[
            'contenedores' => $contenedores,
            'sucursales' => $sucursales,
        ]);
    }
    
    public function store(Request $request)
    {
        $validated = $request->validate([
            'sucursal_id' => 'required|exists:sucursales,id',
            'tipo' => 'required|in:LPN,CTN',
            'cantidad' => 'required|integer|min:1|max:100',
        ]);

        $user = Auth::user();
        $canViewAll = $user->can('contenedores-lpn.view');
        $userSucursalId = $user->sucursal_id;

        // Verificar que el usuario tenga permiso para crear en esta sucursal
        if (!$canViewAll && $validated['sucursal_id'] != $userSucursalId) {
            return redirect()->back()->with('toast', [
                'message' => 'No tienes permiso para crear contenedores en esta sucursal',
                'type' => 'error'
            ]);
        }

        $sucursal = Sucursal::findOrFail($validated['sucursal_id']);
        
        // Obtener código corto de sucursal (ej: LIM01, PIU01, CHI01)
        $codigoSucursal = $this->getCodigoSucursalCorto($sucursal->codigo);
        
        $tipo = $validated['tipo'];
        
        // Buscar el último contenedor de esta sucursal y tipo
        $ultimo = ContenedorLpn::where('tipo_lpn', $tipo)
            ->where('sucursal_id', $sucursal->id)
            ->orderBy('id', 'desc')
            ->first();
        
        // Extraer el número correlativo (últimos 9 dígitos)
        $ultimoNumero = 0;
        if ($ultimo) {
            $codigo = $ultimo->codigo_lpn;
            // Extraer últimos 9 caracteres
            $numeroStr = substr($codigo, -9);
            if (is_numeric($numeroStr)) {
                $ultimoNumero = intval($numeroStr);
            }
        }
        
        $contenedoresCreados = [];
        
        for ($i = 1; $i <= $validated['cantidad']; $i++) {
            // Número de 9 dígitos (max: 999,999,999)
            $numero = str_pad($ultimoNumero + $i, 9, '0', STR_PAD_LEFT);
            
            // FORMATO DE 17 CARACTERES:
            // LPN (3) + LIM01 (5) + 000000001 (9) = 17
            // Ejemplo: LPNLIM01000000001
            $codigo = $tipo . $codigoSucursal . $numero;
            
            // Verificar que el código tenga exactamente 17 caracteres
            if (strlen($codigo) != 17) {
                // Si no tiene 17, ajustar
                $codigo = substr($codigo, 0, 17);
            }
            $existe = ContenedorLpn::where('codigo_lpn', $codigo)->exists();
            if ($existe) {
                continue;
            }
            $contenedor = ContenedorLpn::create([
                'codigo_lpn' => $codigo,
                'sucursal_id' => $sucursal->id,
                'tipo_lpn' => $tipo,
                'estado' => 'VACIO',
                'created_by' => Auth::id(),
                'created_at' => now(),
                'updated_at' => now(),
            ]);
            
            $contenedor->load('sucursal');
            
            $contenedoresCreados[] = [
                'codigo_lpn' => $contenedor->codigo_lpn,
                'tipo_lpn' => $contenedor->tipo_lpn,
                'sucursal_nombre' => $contenedor->sucursal->nombre,
                'sucursal_codigo' => $codigoSucursal,
            ];
        }
        $query = ContenedorLpn::with('sucursal', 'ubicacion', 'creado_por:id,nombres,apellidos,username');
        
        if (!$canViewAll) {
            $query->where('sucursal_id', $userSucursalId);
        }
        
        $todosContenedores = $query->orderBy('id', 'desc')->get();
        
        $sucursales = Sucursal::where('esta_activo', true)
            ->orderBy('nombre', 'asc')
            ->select('id', 'nombre', 'codigo')
            ->get();
        return Inertia::render('plataforma/logistica/contenedores-lpn/index', [
            'contenedores' => $todosContenedores,
            'sucursales' => $sucursales,
            'contenedores_creados' => $contenedoresCreados,
            'toast' => [
                'message' => "Se crearon {$validated['cantidad']} {$tipo}(s) correctamente",
                'type' => 'success'
            ]
        ]);
    }

    /**
     * Convertir código completo de sucursal a código corto de 5 caracteres
     * CJM-LIM-01 -> LIM01
     * CJM-PIU-01 -> PIU01
     * CJM-CHI-01 -> CHI01
     */
    private function getCodigoSucursalCorto(string $codigoCompleto): string
    {
        // CJM-LIM-01 -> LIM01
        $partes = explode('-', $codigoCompleto);
        
        if (count($partes) >= 3) {
            $ciudad = $partes[1] ?? '';
            $numero = $partes[2] ?? '';
            // Asegurar que ciudad sea 3 caracteres y número 2 caracteres
            $ciudad = str_pad(substr($ciudad, 0, 3), 3, '0', STR_PAD_RIGHT);
            $numero = str_pad(substr($numero, 0, 2), 2, '0', STR_PAD_RIGHT);
            return $ciudad . $numero;
        }
        
        // Fallback: usar los últimos 5 caracteres del código
        return substr($codigoCompleto, -5);
    }


    public function show($codigoLpn)
    {
        $contenedor = ContenedorLpn::with('sucursal',
                              'ubicacion',
                              'creado_por:id,nombres,apellidos,username',
                              'contenidos',
                              'contenidos.producto',
                              'contenidos.unidadFisica')
            ->where('codigo_lpn', $codigoLpn)
            ->firstOrFail();
        //return response()->json($contenedor);
        return Inertia::render('plataforma/logistica/contenedores-lpn/detalle', [
            'contenedor' => $contenedor,
        ]);
    }

   
}
