<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>@yield('title')</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://unpkg.com/lucide@latest"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
    <style>
        body {
            font-family: 'Inter', sans-serif;
        }
    </style>
</head>

<body class="bg-[#0f172a] text-slate-200 antialiased overflow-hidden">
    <div class="relative flex min-h-screen flex-col items-center justify-center p-6 text-center">

        <!-- Círculos de luz decorativos -->
        <div class="absolute top-0 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-[120px]"></div>
        <div class="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-[120px]"></div>

        <div class="z-10 max-w-md w-full space-y-8">
            <!-- Contenedor del Icono/Imagen -->
            <div class="flex justify-center">
                <div
                    class="p-6 bg-slate-800/50 rounded-2xl border border-slate-700 shadow-xl ring-1 ring-inset ring-white/10">
                    @yield('icon')
                </div>
            </div>

            <!-- Textos -->
            <div class="space-y-4">
                <h1
                    class="text-7xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
                    @yield('code')
                </h1>
                <h2 class="text-2xl font-bold text-white leading-tight">
                    @yield('title')
                </h2>
                <p class="text-slate-400 text-lg">
                    @yield('message')
                </p>
            </div>

            <!-- Acciones -->
            <div class="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                <a href="{{ url('/') }}"
                    class="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-500 transition-all shadow-lg shadow-indigo-500/20">
                    <i data-lucide="home" class="w-4 h-4 mr-2"></i> Ir al Inicio
                </a>
                <button onclick="window.history.back()"
                    class="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-slate-800 text-slate-300 font-semibold border border-slate-700 hover:bg-slate-700 transition-all">
                    <i data-lucide="arrow-left" class="w-4 h-4 mr-2"></i> Regresar
                </button>
            </div>
        </div>

        <footer class="absolute bottom-8 text-slate-500 text-sm italic">
            &copy; {{ date('Y') }} - {{ config('app.name') }}
        </footer>
    </div>

    <script>
        lucide.createIcons();
    </script>
</body>

</html>
