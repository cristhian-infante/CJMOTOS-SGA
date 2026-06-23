<?php

namespace App\Models\Compras;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;
use App\Models\Auth\User;
use App\Models\Inventario\Producto;
use App\Models\Inventario\Lote;
use App\Models\Compras\Compra;
use \Spatie\Activitylog\Models\Activity;
use App\Models\Logistica\Transferencia;
use App\Models\Ventas\Venta;
use App\Models\General\Sucursal;

class GuiasRemision extends Model
{
    use SoftDeletes,LogsActivity;

    protected $table = 'guias_remision';

   protected $fillable = [
      'transferencia_id', 
      'venta_id', 
      'sucursal_origen_id', 
      'sucursal_destino_id',
      'serie',
      'numero',
      'fecha_emision',
      'fecha_inicio_traslado',
      'ubigeo_partida',
      'direccion_partida',
      'ubigeo_llegada',
      'direccion_llegada',
      'motivo_traslado',
      'modalidad_transporte',
      'transportista_ruc',
      'transportista_razon_social',
      'conductor_dni',
      'conductor_nombre',
      'conductor_licencia',
      'vehiculo_placa',
      'estado_sunat',
      'descripcion_sustento',
      'created_by', 
      'updated_by',
      'deleted_by',  
    ];

    //Auditoria
    public function creado_por() { return $this->belongsTo(User::class, 'created_by'); }
    public function actualizado_por() { return $this->belongsTo(User::class, 'updated_by'); }
    public function eliminado_por() { return $this->belongsTo(User::class, 'deleted_by'); }

    //Relaciones
    public function sucursalOrigen() { return $this->belongsTo(Sucursal::class, 'sucursal_origen_id'); }
    public function sucursalDestino() { return $this->belongsTo(Sucursal::class, 'sucursal_destino_id'); }
    public function transferencia() { return $this->belongsTo(Transferencia::class, 'transferencia_id'); }
    public function venta() { return $this->belongsTo(Venta::class, 'venta_id'); }

    // Spatie ActivityLogs
    protected static $recordEvents = ['created', 'updated', 'deleted', 'restored', 'forceDeleted'];
    

    public function getActivitylogOptions(): LogOptions 
    {
        return LogOptions::defaults()
            ->logFillable() 
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs()
            ->useLogName('GuiaRemision');
    }

    public function tapActivity(Activity $activity, string $eventName)
    {
        $descripcion = [
        'created'      => 'ha sido creada',
        'updated'      => 'ha sido actualizada',
        'deleted'      => 'ha sido enviada a la papelera',
        'restored'     => 'ha sido restaurada',
        'forceDeleted' => 'ha sido eliminada permanentemente',
        ];

        $descripcion = $descripciones[$eventName] ?? "realizó la acción: {$eventName}";
        
        $activity->description = "La guia de remision " . $this->id . " " . $descripcion . ".";
    }
}
