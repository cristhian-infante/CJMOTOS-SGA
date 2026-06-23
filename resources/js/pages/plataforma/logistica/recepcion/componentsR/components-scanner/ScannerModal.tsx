import { useEffect, useRef } from 'react';
import { X, Camera } from 'lucide-react';
import { Html5QrcodeScanner } from 'html5-qrcode';

interface ScannerModalProps {
    isOpen: boolean;
    onClose: () => void;
    onScanSuccess: (decodedText: string) => void;
    title: string;
    subtitle: string;
    scannedItemName?: string | null;
}

export const ScannerModal = ({ isOpen, onClose, onScanSuccess, title, subtitle, scannedItemName }: ScannerModalProps) => {
    const scannerRef = useRef<Html5QrcodeScanner | null>(null);

    // Reproducir sonido de éxito
    const playBeep = () => {
        try {
            const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.value = 880;
            gainNode.gain.value = 0.3;
            
            oscillator.start();
            gainNode.gain.exponentialRampToValueAtTime(0.00001, audioContext.currentTime + 0.3);
            oscillator.stop(audioContext.currentTime + 0.3);
            
            if (audioContext.state === 'suspended') {
                audioContext.resume();
            }
        } catch (e) {
            console.warn('No se pudo reproducir el sonido:', e);
        }
    };

    // Iniciar escáner
    const iniciarScanner = () => {
        const readerElement = document.getElementById('reader');
        if (!readerElement) {
            console.error('Elemento #reader no encontrado');
            return;
        }

        if (scannerRef.current) {
            scannerRef.current.clear();
            scannerRef.current = null;
        }

        const scanner = new Html5QrcodeScanner(
            "reader",
            {
                fps: 10,
                qrbox: { width: 250, height: 250 },
                aspectRatio: 1.0,
                showTorchButton: true,
                torch: false,
            },
            false
        );

        scanner.render(
            (decodedText) => {
                playBeep();
                scanner.clear();
                scannerRef.current = null;
                onScanSuccess(decodedText);
            },
            (error) => {
                console.warn('Error de escaneo:', error);
            }
        );

        scannerRef.current = scanner;
    };

    // Limpiar escáner
    const limpiarScanner = () => {
        if (scannerRef.current) {
            scannerRef.current.clear();
            scannerRef.current = null;
        }
    };

    // Cuando el modal se abre, iniciar escáner
    useEffect(() => {
        if (isOpen) {
            // Pequeño delay para asegurar que el DOM esté listo
            const timer = setTimeout(() => {
                iniciarScanner();
            }, 300);
            return () => clearTimeout(timer);
        } else {
            limpiarScanner();
        }
    }, [isOpen]);

    // Limpiar al desmontar
    useEffect(() => {
        return () => {
            limpiarScanner();
        };
    }, []);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex flex-col bg-black/95 backdrop-blur-sm">
            <div className="flex items-center justify-between p-6 pt-10">
                <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full border border-blue-600/30 bg-blue-600/20 text-blue-400">
                        <Camera className="h-4 w-4" />
                    </div>
                    <div>
                        <span className="block text-[10px] font-black tracking-widest text-zinc-500 uppercase">
                            {title}
                        </span>
                        <h2 className="text-sm font-bold tracking-tight text-white uppercase">
                            {subtitle}
                        </h2>
                    </div>
                </div>

                {scannedItemName && (
                    <div className="flex items-center gap-2 rounded-full bg-blue-600/30 px-3 py-1">
                        <div className="rounded-full bg-blue-500 p-0.5">
                            <div className="h-2 w-2 rounded-full bg-white" />
                        </div>
                        <span className="text-xs font-medium text-blue-300 truncate max-w-[150px]">
                            {scannedItemName}
                        </span>
                    </div>
                )}

                <button
                    onClick={onClose}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-zinc-900 text-zinc-400 transition-transform active:scale-95"
                >
                    <X className="h-6 w-6" />
                </button>
            </div>

            <div className="relative flex-1 px-4">
                <div className="relative h-full w-full overflow-hidden rounded-[3rem] border border-zinc-800 bg-black">
                    <div id="reader" className="h-full w-full" />
                    
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                        <div className="relative h-[220px] w-[280px]">
                            <div className="absolute top-0 left-0 h-10 w-10 rounded-tl-3xl border-t-4 border-l-4 border-blue-500" />
                            <div className="absolute top-0 right-0 h-10 w-10 rounded-tr-3xl border-t-4 border-r-4 border-blue-500" />
                            <div className="absolute bottom-0 left-0 h-10 w-10 rounded-bl-3xl border-b-4 border-l-4 border-blue-500" />
                            <div className="absolute right-0 bottom-0 h-10 w-10 rounded-br-3xl border-r-4 border-b-4 border-blue-500" />
                            <div className="animate-scanner-line absolute inset-x-4 top-1/2 h-[2px] bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.8)]" />
                            <div className="absolute -bottom-12 w-full text-center">
                                <p className="animate-pulse text-[10px] font-bold tracking-[0.2em] text-blue-400/80 uppercase">
                                    Alinee el código en el centro
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_100px_rgba(0,0,0,0.5)]" />
                </div>
            </div>

            <div className="p-8 text-center text-zinc-500">
                <p className="text-[10px] leading-tight font-medium tracking-widest uppercase opacity-50">
                    Sistema de Escaneo de Alta Precisión
                </p>
            </div>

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
                        #reader {
                            height: 100%;
                            width: 100%;
                            background: #000;
                        }
                        #reader__dashboard_section_csr span {
                            color: white !important;
                        }
                    `,
                }}
            />
        </div>
    );
};