@extends('errors.layout')

@section('title', 'En mantenimiento')
@section('code', '503')
@section('icon')
    <i data-lucide="wrench" class="w-20 h-20 text-blue-400"></i>
@endsection
@section('message', 'Estamos realizando mejoras rápidas. Volveremos en unos minutos.')
