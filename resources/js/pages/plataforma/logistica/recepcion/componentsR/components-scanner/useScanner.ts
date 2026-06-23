import { useRef, useState, useEffect } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';

interface UseScannerProps {
    onSuccess: (decodedText: string) => void;
    onError?: (error: string) => void;
}

export const useScanner = ({ onSuccess, onError }: UseScannerProps) => {
    const [isScanning, setIsScanning] = useState(false);
    const scannerRef = useRef<Html5QrcodeScanner | null>(null);
    const audioContextRef = useRef<AudioContext | null>(null);

    // Reproducir sonido de éxito
    const playBeep = () => {
        try {
            if (!audioContextRef.current) {
                audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
            }
            const context = audioContextRef.current;
            const oscillator = context.createOscillator();
            const gainNode = context.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(context.destination);

            oscillator.frequency.value = 880;
            gainNode.gain.value = 0.3;

            oscillator.start();
            gainNode.gain.exponentialRampToValueAtTime(0.00001, context.currentTime + 0.3);
            oscillator.stop(context.currentTime + 0.3);

            if (context.state === 'suspended') {
                context.resume();
            }
        } catch (e) {
            console.warn('No se pudo reproducir el sonido:', e);
        }
    };

    const iniciarScanner = () => {
        // Esperar a que el DOM esté listo
        setTimeout(() => {
            const readerElement = document.getElementById('reader');
            if (!readerElement) {
                console.error('Elemento #reader no encontrado');
                return;
            }

            if (scannerRef.current) {
                scannerRef.current.clear();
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
                    setIsScanning(false);
                    onSuccess(decodedText);
                },
                (error) => {
                    if (onError) onError(error);
                }
            );

            scannerRef.current = scanner;
            setIsScanning(true);
        }, 100);
    };

    const cerrarScanner = () => {
        if (scannerRef.current) {
            try {
                scannerRef.current.clear();
            } catch (e) {
                console.warn('Error al limpiar scanner:', e);
            }
            scannerRef.current = null;
        }
        setIsScanning(false);
    };

    useEffect(() => {
        return () => {
            if (scannerRef.current) {
                try {
                    scannerRef.current.clear();
                } catch (e) { }
            }
            if (audioContextRef.current) {
                audioContextRef.current.close();
            }
        };
    }, []);

    return {
        isScanning,
        iniciarScanner,
        cerrarScanner,
        playBeep,
    };
};