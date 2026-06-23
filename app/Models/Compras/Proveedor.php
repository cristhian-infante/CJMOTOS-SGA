<?php

namespace App\Models\Compras;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;
use App\Models\Auth\User;
use App\Models\Compras\Compra;
use App\Models\Inventario\Marca;
use App\Models\Inventario\Categoria;
use App\Models\General\Sucursal;

class Proveedor extends Model
{
    use SoftDeletes, LogsActivity;
    protected $table = 'proveedores';

    protected $fillable = [
        'slug',
        'ruc',
        'razon_social',
        'nombre_comercial',
        'contacto_nombre',
        'correo',
        'telefono',
        'whatsapp',
        'direccion',
        'web',
        'tipo_persona',
        'representante_legal',
        'codigo_contribuyente',
        'pais_origen',
        'codigo_aduanero',
        'numero_partida_arancelaria',
        'incoterm',
        'puerto_embarque',
        'puerto_llegada',
        'tiempo_entrega_dias',
        'es_importador_directo',
        'moneda_contrato',
        'ajuste_tipo_cambio',
        'plazo_credito_dias',
        'descuento_volumen_porcentaje',
        'condicion_pago',
        'banco',
        'numero_cuenta',
        'tipo_cuenta',
        'cci',        
        'es_fabricante',
        'es_distribuidor',
        'stock_minimo_compra',
        'politica_devolucion_dias',
        'certificacion_calidad',
        'fecha_ultima_auditoria_calidad',
        'fecha_certificacion_iso',
        'esta_activo',
        'observaciones',
        'clasificacion',
        
        // NUEVOS CAMPOS PARA GUARDAR DATOS INFORMATIVOS EN JSON
        'marcas_suministradas_ids',
        'categorias_suministradas_ids',
        'sucursales_cobertura_ids',

        'created_by',
        'updated_by',
        'deleted_by'
    ];

    // CONVERSIÓN AUTOMÁTICA DE ATRIBUTOS (CASTS)
    protected $casts = [
        'marcas_suministradas_ids'     => 'array',
        'categorias_suministradas_ids' => 'array',
        'sucursales_cobertura_ids'     => 'array',
        'es_importador_directo'        => 'boolean',
        'ajuste_tipo_cambio'           => 'boolean',
        'es_fabricante'                => 'boolean',
        'es_distribuidor'              => 'boolean',
        'certificacion_calidad'        => 'boolean',
        'esta_activo'                  => 'boolean',
        'fecha_ultima_auditoria_calidad' => 'datetime:Y-m-d',
        'fecha_certificacion_iso'      => 'datetime:Y-m-d',
    ];

    protected static $recordEvents = ['created', 'updated', 'deleted', 'restored', 'forceDeleted'];

    // --- Relaciones ---
    public function creado_por() { return $this->belongsTo(User::class, 'created_by'); }
    public function actualizado_por() { return $this->belongsTo(User::class, 'updated_by'); }
    public function eliminado_por() { return $this->belongsTo(User::class, 'deleted_by'); }
    public function compras() { return $this->hasMany(Compra::class, 'proveedor_id'); }

    // NOTA: Se eliminaron marcas(), categorias() y sucursales() porque ya no usan tablas pivote.
    // Si en tu UI necesitas renderizar los nombres de las marcas/categorías que guardaste en JSON, 
    // puedes usar estos métodos de ayuda (Accessors) de Eloquent muy limpios:

    public function getMarcasDetalleAttribute()
    {
        if (!$this->marcas_suministradas_ids) return collect();
        return \App\Models\Inventario\Marca::whereIn('id', $this->marcas_suministradas_ids)->get();
    }

    public function getCategoriasDetalleAttribute()
    {
        if (!$this->categorias_suministradas_ids) return collect();
        return \App\Models\Inventario\Categoria::whereIn('id', $this->categorias_suministradas_ids)->get();
    }

    public function getSucursalesDetalleAttribute()
    {
        if (!$this->sucursales_cobertura_ids) return collect();
        return \App\Models\General\Sucursal::whereIn('id', $this->sucursales_cobertura_ids)->get();
    }


    // --- Configuración de Spatie Activitylog ---

    public function getActivitylogOptions(): LogOptions 
    {
        return LogOptions::defaults()
            ->logFillable() 
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs()
            ->useLogName('Proveedores');
    }
    
    public function tapActivity(\Spatie\Activitylog\Models\Activity $activity, string $eventName)
    {
        $descripciones = [
            'created'      => 'ha sido creado',
            'updated'      => 'ha sido actualizado',
            'deleted'      => 'ha sido enviado a la papelera',
            'restored'     => 'ha sido restaurado',
            'forceDeleted' => 'ha sido eliminado permanentemente',
        ];

        $descripcion = $descripciones[$eventName] ?? "realizó la acción: {$eventName}";
        
        $activity->description = "El proveedor " . $this->razon_social . " " . $descripcion . ".";
    }
}