<?php

namespace App\Models\Finanzas;

use Illuminate\Database\Eloquent\Model;
use App\Models\compras\Compra;
use App\Models\Finanzas\MetodoPago;

class PagosRealizado extends Model
{
    protected $table = 'pagos_realizados';
    protected $fillable = [
        'compra_id',
        'monto',
        'fecha_pago',
        'numero_transaccion',
        'documento_referencia',
    ];
    //RELACION CON COMPRAS
    public function compra()
    {
        return $this->belongsTo(Compra::class);
    }
    //RELACION CON METODOS DE PAGO
    public function metodo_pago()
    {
        return $this->belongsTo(MetodoPago::class);
    }
}
