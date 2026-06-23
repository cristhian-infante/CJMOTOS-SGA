@extends('errors.layout')

@section('title', 'Página expirada')
@section('code', '419')
@section('icon')
    <i data-lucide="clock" class="w-20 h-20 text-yellow-400"></i>
@endsection
@section('message', 'Tu sesión ha expirado por inactividad. Por favor, refresca la página o vuelve a iniciar sesión.')
