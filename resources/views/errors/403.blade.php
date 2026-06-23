@extends('errors.layout')

@section('title', 'Acceso restringido')
@section('code', '403')
@section('icon')
    <i data-lucide="shield-off" class="w-20 h-20 text-red-400"></i>
@endsection
@section('message', 'Lo sentimos, no tienes los permisos necesarios para ver este contenido.')
