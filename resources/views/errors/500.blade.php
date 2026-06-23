@extends('errors.layout')

@section('title', 'Error interno')
@section('code', '500')
@section('icon')
    <i data-lucide="server-crash" class="w-20 h-20 text-orange-400"></i>
@endsection
@section('message', '¡Ups! Algo salió mal de nuestro lado. Estamos trabajando para solucionarlo.')
