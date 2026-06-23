<?php

namespace App\Http\Controllers\Logistica;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

use Inertia\Inertia;


class AsignacionController extends Controller
{
    public function index(){
        return Inertia::render('plataforma/logistica/asignacion/index');
    }
}
