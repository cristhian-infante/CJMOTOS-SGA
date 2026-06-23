<?php

namespace App\Models\Inventario;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;
use App\Models\Auth\User;
use App\Models\Inventario\ProductoEspecificacion;
use App\Models\Inventario\UnidadFisica;
use App\Models\Inventario\Lote;
//use App\Models\Inventario\ProductoStock;
use App\Models\Inventario\Categoria;
use App\Models\Inventario\Marca;
use Spatie\Activitylog\Models\Activity;
use App\Models\Compras\CompraDetalle;
use App\Models\Logistica\LpnContenido;
use App\Models\Inventario\Kardex;

class Producto extends Model
{
    use SoftDeletes, LogsActivity;

    protected $table = 'productos';

    protected $fillable = [
        'codigo_sku', 
        'codigo_barras',       
        'nombre',
        'slug',
        'descripcion_corta',
        'descripcion_detallada',
        'categoria_id',
        'marca_id',
        'porcentaje_igv',
        'unidad_medida',
        'stock_minimo_alerta',
        'es_vehiculo',
        'maneja_lote',
        'imagen_principal',
        'esta_activo',
        'created_by',
        'updated_by',
        'deleted_by'
    ];


    // ============ AUDITORIA ==============
    public function creado_por() { return $this->belongsTo(User::class, 'created_by'); }
    public function actualizado_por() { return $this->belongsTo(User::class, 'updated_by'); }
    public function eliminado_por() { return $this->belongsTo(User::class, 'deleted_by'); }
    
    // =========== RELACIONES =============
    public function categoria() { return $this->belongsTo(Categoria::class, 'categoria_id'); }
    public function marca() { return $this->belongsTo(Marca::class, 'marca_id'); }
    public function especificaciones() { return $this->hasOne(ProductoEspecificacion::class, 'producto_id'); }
    public function unidadesFisicas() { return $this->hasMany(UnidadFisica::class, 'producto_id'); }
    public function lotes() { return $this->hasMany(Lote::class, 'producto_id'); }
    public function kardex() { return $this->hasMany(Kardex::class, 'producto_id'); }
    //public function stocks() { return $this->hasMany(ProductoStock::class, 'producto_id'); }
    public function compraDetalles() { return $this->hasMany(CompraDetalle::class, 'producto_id'); }    
    public function lpnContenidos() { return $this->hasMany(LpnContenido::class, 'producto_id'); }
    
    // ========== ACCESSORS ==========
    public function getCantidadIngresadaRepuestosAttribute()
    {
        if ($this->es_vehiculo) {
            return 0;
        }
        
        // Suma las cantidades de compra_detalles
        return $this->compraDetalles()->sum('cantidad_pedida');
    }
    public function getCantidadIngresadaVehiculosAttribute()
    {
        if (!$this->es_vehiculo) {
            return 0;
        }
        
        // Para vehículos, contar unidades físicas ingresadas
        return $this->unidadesFisicas()->count();
    }

    public function getStockGeneralAttribute()
    {
        if ($this->es_vehiculo) {
            return $this->unidadesFisicas()->where('estado_stock', 'disponible')->count();
        }
        
        return $this->lpnContenidos()->sum('cantidad');
    }
    



    // ========== CONFIGURACION DE SPATIE ACTIVITYLOG ===========
    protected static $recordEvents = ['created', 'updated', 'deleted', 'restored', 'forceDeleted'];
    public function getActivitylogOptions(): LogOptions 
    {
        return LogOptions::defaults()
            ->logFillable() 
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs()
            ->useLogName('Productos');
    }
    
    public function tapActivity(Activity $activity, string $eventName)
    {
        $descripciones = [
        'created'      => 'ha sido creado',
        'updated'      => 'ha sido actualizado',
        'deleted'      => 'ha sido enviado a la papelera',
        'restored'     => 'ha sido restaurado',
        'forceDeleted' => 'ha sido eliminado permanentemente',
        ];

        $descripcion = $descripciones[$eventName] ?? "realizó la acción: {$eventName}";
        
        $activity->description = "El producto " . $this->nombre . " " . $descripcion . ".";
    }
    
    
}