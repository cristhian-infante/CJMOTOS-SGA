<?php

namespace App\Models\Finanzas;

use Illuminate\Database\Eloquent\Model;

class MetodoPago extends Model
{
    protected $table = 'metodos_pago';
    protected $fillable = [
        'nombre',
        'instrucciones',
    ];
    //RELACION CON METODOS DE PAGO
    public function compras()
    {
        return $this->hasMany(Compra::class);
    }
    //RELACION CON COMPRAS
    public function metodo_pago()
    {
        return $this->belongsTo(Compra::class);
    }
}
