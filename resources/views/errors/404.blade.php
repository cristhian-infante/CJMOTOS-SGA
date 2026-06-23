{{-- resources/views/errors/404-minimal.blade.php --}}
<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>404 - Página no encontrada</title>

    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">

    <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@100;200;300;400;500;600;700;800;900&display=swap');

        * {
            font-family: 'Inter', sans-serif;
        }
    </style>
</head>

<body class="bg-white dark:bg-gray-900">

    <div class="min-h-screen flex items-center justify-center p-4">
        <div class="max-w-md w-full text-center">
            {{-- Logo o icono --}}
            <div class="mb-8">
                <div
                    class="w-20 h-20 mx-auto bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-700 rounded-2xl flex items-center justify-center">
                    <i class="fas fa-exclamation-triangle text-3xl text-gray-400 dark:text-gray-600"></i>
                </div>
            </div>

            {{-- Código de error --}}
            <h1 class="text-8xl font-black text-gray-900 dark:text-white mb-4 tracking-tighter">
                404
            </h1>

            {{-- Mensaje --}}
            <h2 class="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">
                Página no encontrada
            </h2>

            <p class="text-gray-500 dark:text-gray-400 mb-8">
                Lo sentimos, no pudimos encontrar la página que estás buscando.
            </p>

            {{-- Botones --}}
            <div class="space-y-3">
                <a href="{{ url('/') }}"
                    class="inline-flex items-center justify-center w-full gap-2 px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-lg font-medium text-sm transition-all hover:bg-gray-800 dark:hover:bg-gray-100">
                    <i class="fas fa-arrow-left text-xs"></i>
                    Volver al inicio
                </a>

                <a href="{{ url()->previous() }}"
                    class="inline-flex items-center justify-center w-full gap-2 px-4 py-2 border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-medium text-sm transition-all hover:bg-gray-50 dark:hover:bg-gray-800">
                    <i class="fas fa-history text-xs"></i>
                    Ir atrás
                </a>
            </div>

            {{-- Código de error --}}
            <div class="mt-8 pt-6 border-t border-gray-200 dark:border-gray-800">
                <code class="text-xs text-gray-400 dark:text-gray-600">
                    {{ request()->getRequestUri() }}
                </code>
            </div>
        </div>
    </div>

</body>

</html>
