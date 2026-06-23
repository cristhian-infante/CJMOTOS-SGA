// hooks/use-scanner.ts
import { useState, useRef, useEffect } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

export function useScanner(onScan: (code: string) => void) {
    const [isScanning, setIsScanning] = useState(false);
    const [scanError, setScanError] = useState<string | null>(null);
    const scannerRef = useRef<Html5Qrcode | null>(null);

    const playBeep = (type: 'success' | 'error') => {
        const context = new (window.AudioContext || (window as any).webkitAudioContext)();
        const osc = context.createOscillator();
        const gain = context.createGain();
        osc.connect(gain);
        gain.connect(context.destination);

        if (type === 'success') {
            osc.frequency.setValueAtTime(880, context.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 0.2);
            osc.start(); osc.stop(context.currentTime + 0.2);
        } else {
            osc.frequency.setValueAtTime(150, context.currentTime);
            osc.type = 'square';
            gain.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 0.5);
            osc.start(); osc.stop(context.currentTime + 0.5);
        }
    };

    const stopScanner = async () => {
        if (scannerRef.current?.isScanning) {
            await scannerRef.current.stop();
            scannerRef.current.clear();
        }
        scannerRef.current = null;
    };

    useEffect(() => {
        if (isScanning && !scanError) {
            const scanner = new Html5Qrcode('reader');
            scannerRef.current = scanner;
            scanner.start(
                { facingMode: 'environment' },
                { fps: 30 },
                (text) => onScan(text),
                () => { }
            ).catch(() => setIsScanning(false));
        }
        return () => { stopScanner(); };
    }, [isScanning, scanError]);

    return { isScanning, setIsScanning, scanError, setScanError, stopScanner, playBeep };
}