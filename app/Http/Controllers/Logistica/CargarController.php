<?php

namespace App\Http\Controllers\Logistica;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

use Inertia\Inertia;

class CargarController extends Controller
{
    public function index(){
        return Inertia::render('plataforma/logistica/cargar/index');
    }
}
