<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\URL; // Importante añadir esta línea

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Forzamos HTTPS si la URL de la App contiene el dominio de los túneles
        // if (str_contains(config('app.url'), 'trycloudflare.com')) {
        //     URL::forceScheme('https');
        // }
    }
}