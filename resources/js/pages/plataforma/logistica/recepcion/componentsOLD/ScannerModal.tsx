// components/inventory/ScannerModal.tsx
import { Button } from '@/components/ui/button';
import { AlertTriangle, ShieldCheck, X, Zap } from 'lucide-react';
import { useEffect } from 'react';  // ← Agregar este import

interface Props {
    step: number;
    error: string | null;
    onClose: () => void;
    onRetry: () => void;
    onReady?: () => void;  // ← AGREGAR ESTA LÍNEA
}

export const ScannerModal = ({ step, error, onClose, onRetry, onReady }: Props) => {
    // ← AGREGAR ESTE useEffect
    useEffect(() => {
        if (!error && onReady) {
            const timer = setTimeout(() => onReady(), 200);
            return () => clearTimeout(timer);
        }
    }, [error, onReady]);

    return (
        <div className="fixed inset-0 z-[100] flex flex-col bg-black/95 backdrop-blur-sm transition-all">
            {/* Header superior minimalista */}
            <div className="flex items-center justify-between p-6 pt-10">
                <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full border border-blue-600/30 bg-blue-600/20 text-blue-400">
                        {step === 1 ? <ShieldCheck className="h-4 w-4" /> : <Zap className="h-4 w-4" />}
                    </div>
                    <div>
                        <span className="block text-[10px] font-black tracking-widest text-zinc-500 uppercase">
                            {step === 1 ? 'Escaneo de Producto' : 'Escaneo de LPN/CTN'}
                        </span>
                        <h2 className="text-sm font-bold tracking-tight text-white uppercase">
                            {step === 1 ? 'Identificando Producto' : 'Asignando Contenedor'}
                        </h2>
                    </div>
                </div>

                <button
                    onClick={onClose}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-zinc-900 text-zinc-400 transition-transform active:scale-95"
                >
                    <X className="h-6 w-6" />
                </button>
            </div>

            {/* Contenedor del Escáner */}
            <div className="relative flex-1 px-4">
                <div className="relative h-full w-full overflow-hidden rounded-[3rem] border border-zinc-800 bg-zinc-950">
                    {/* Pantalla de Error */}
                    {error ? (
                        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-zinc-950/95 p-8 text-center backdrop-blur-xl">
                            <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full border border-orange-500/20 bg-orange-500/10 text-orange-500 shadow-[0_0_30px_rgba(249,115,22,0.2)]">
                                <AlertTriangle className="h-12 w-12" />
                            </div>

                            <h3 className="mb-2 text-xl font-black tracking-tighter text-white uppercase">Atención: Producto Restringido</h3>

                            <div className="mb-8 rounded-2xl border border-white/10 bg-white/5 p-4">
                                <p className="text-sm leading-relaxed font-medium text-orange-200">{error}</p>
                            </div>

                            <Button
                                className="h-14 w-full rounded-2xl bg-orange-500 font-black text-white shadow-lg shadow-orange-500/20 hover:bg-orange-600"
                                onClick={onRetry}
                            >
                                ENTENDIDO / REINTENTAR
                            </Button>
                        </div>
                    ) : (
                        <>
                            {/* El ID 'reader' donde html5-qrcode inyecta el video */}
                            <div id="reader" className="h-full w-full object-cover grayscale-[0.3]" />

                            {/* Superposición de Guía (Overlay) */}
                            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                                {/* Cuadrante de enfoque */}
                                <div className="relative h-[220px] w-[280px]">
                                    {/* Esquinas brillantes */}
                                    <div className="absolute top-0 left-0 h-10 w-10 rounded-tl-3xl border-t-4 border-l-4 border-blue-500" />
                                    <div className="absolute top-0 right-0 h-10 w-10 rounded-tr-3xl border-t-4 border-r-4 border-blue-500" />
                                    <div className="absolute bottom-0 left-0 h-10 w-10 rounded-bl-3xl border-b-4 border-l-4 border-blue-500" />
                                    <div className="absolute right-0 bottom-0 h-10 w-10 rounded-br-3xl border-r-4 border-b-4 border-blue-500" />

                                    {/* Línea láser animada */}
                                    <div className="animate-scanner-line absolute inset-x-4 top-1/2 h-[2px] bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.8)]" />

                                    {/* Mensaje flotante dentro del cuadro */}
                                    <div className="absolute -bottom-12 w-full text-center">
                                        <p className="animate-pulse text-[10px] font-bold tracking-[0.2em] text-blue-400/80 uppercase">
                                            Alinee el código de barras
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Degradado para que el video no se vea cortado bruscamente */}
                            <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_100px_rgba(0,0,0,0.5)]" />
                        </>
                    )}
                </div>
            </div>

            {/* Footer con instrucciones extra */}
            <div className="p-8 text-center text-zinc-500">
                <p className="text-[10px] leading-tight font-medium tracking-widest uppercase opacity-50">
                    Sistema de Escaneo de Alta Precisión <br /> SIGACF Mobile v3.0
                </p>
            </div>

            {/* Estilos CSS Inline para la animación del láser */}
            <style
                dangerouslySetInnerHTML={{
                    __html: `
                        @keyframes scanner-line {
                            0% { transform: translateY(-100px); opacity: 0; }
                            50% { opacity: 1; }
                            100% { transform: translateY(100px); opacity: 0; }
                        }
                        .animate-scanner-line {
                            animation: scanner-line 2s infinite ease-in-out;
                        }
                        #reader video {
                            object-fit: cover !important;
                            height: 100% !important;
                            width: 100% !important;
                        }
                    `,
                }}
            />
        </div>
    );
};