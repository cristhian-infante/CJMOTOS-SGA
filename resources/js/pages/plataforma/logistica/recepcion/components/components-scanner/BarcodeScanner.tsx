// components/logistica/recepcion/components-scanner/BarcodeScanner.tsx
import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { X, Zap, Camera, ScanLine } from 'lucide-react';

interface BarcodeScannerProps {
    onScanComplete: (code: string) => void;
    onClose: () => void;
    title?: string;
    subtitle?: string;
}

export function BarcodeScanner({ 
    onScanComplete, 
    onClose, 
    title = "Escanear código",
    subtitle = "Producto o LPN"
}: BarcodeScannerProps) {
    const [error, setError] = useState<string | null>(null);
    const [torchEnabled, setTorchEnabled] = useState(false);
    const [isScanning, setIsScanning] = useState(true);
    const [isProcessing, setIsProcessing] = useState(false);
    const scannerRef = useRef<Html5Qrcode | null>(null);
    const scannerId = 'recepcion-scanner';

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

    // Vibración en móviles
    const vibrate = () => {
        if (window.navigator && window.navigator.vibrate) {
            window.navigator.vibrate(200);
        }
    };

    const startScanner = async () => {
        try {
            setError(null);
            setIsScanning(true);
            setIsProcessing(false);
            
            const element = document.getElementById(scannerId);
            if (!element) {
                throw new Error('Elemento no encontrado');
            }
            
            const scanner = new Html5Qrcode(scannerId);
            scannerRef.current = scanner;
            
            await scanner.start(
                { facingMode: "environment" },
                {
                    fps: 30,
                    qrbox: { width: 300, height: 300 },
                    aspectRatio: 1.777,
                },
                (decodedText) => {
                    if (isProcessing) return;
                    setIsProcessing(true);
                    
                    const code = decodedText.trim().toUpperCase();
                    playBeep();
                    vibrate();
                    stopScanner();
                    onScanComplete(code);
                },
                (err) => {
                    console.debug('Scan error:', err);
                }
            );
        } catch (err) {
            console.error('Error:', err);
            setError('No se pudo acceder a la cámara. Verifica los permisos.');
            setIsScanning(false);
        }
    };

    const stopScanner = async () => {
        if (scannerRef.current) {
            try {
                await scannerRef.current.stop();
                await scannerRef.current.clear();
            } catch (err) {}
            scannerRef.current = null;
        }
        setIsScanning(false);
    };

    const handleClose = () => {
        stopScanner();
        onClose();
    };

    const toggleTorch = async () => {
        if (scannerRef.current && !torchEnabled) {
            try {
                await scannerRef.current.applyVideoConstraints({
                    advanced: [{ torch: true }] as any
                });
                setTorchEnabled(true);
            } catch (err) {
                console.error('Linterna no soportada');
            }
        } else if (scannerRef.current && torchEnabled) {
            try {
                await scannerRef.current.applyVideoConstraints({
                    advanced: [{ torch: false }] as any
                });
                setTorchEnabled(false);
            } catch (err) {}
        }
    };

    useEffect(() => {
        startScanner();
        return () => {
            stopScanner();
        };
    }, []);

    // Prevenir scroll del body cuando el scanner está abierto
    useEffect(() => {
        const originalOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = originalOverflow;
        };
    }, []);

    if (error) {
        return (
            <div style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: '#000',
                zIndex: 9999,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'column',
                gap: 20,
                padding: 20
            }}>
                <div style={{
                    width: 60,
                    height: 60,
                    borderRadius: 30,
                    background: 'rgba(239,68,68,0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                }}>
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="8" x2="12" y2="12" />
                        <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                </div>
                <p style={{ color: '#fff', textAlign: 'center', margin: 0 }}>{error}</p>
                <div style={{ display: 'flex', gap: 12, marginTop: 10 }}>
                    <button
                        onClick={startScanner}
                        style={{
                            padding: '10px 24px',
                            background: '#fff',
                            border: 'none',
                            borderRadius: 8,
                            cursor: 'pointer',
                            fontWeight: 500
                        }}
                    >
                        Reintentar
                    </button>
                    <button
                        onClick={handleClose}
                        style={{
                            padding: '10px 24px',
                            background: 'transparent',
                            border: '1px solid #fff',
                            borderRadius: 8,
                            color: '#fff',
                            cursor: 'pointer'
                        }}
                    >
                        Cancelar
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div style={{
            position: 'fixed',
            inset: 0,
            background: '#000',
            zIndex: 999999,
            width: '100vw',
            height: '100vh'
        }}>
            {/* Header */}
            <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                padding: '20px 20px 60px 20px',
                background: 'linear-gradient(180deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0) 100%)',
                zIndex: 10
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h2 style={{ color: '#fff', fontSize: 18, fontWeight: 600, margin: 0 }}>{title}</h2>
                        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 11, marginTop: 4, marginBottom: 0 }}>
                            {subtitle}
                        </p>
                    </div>
                    <button
                        onClick={handleClose}
                        style={{
                            width: 36,
                            height: 36,
                            borderRadius: 18,
                            background: 'rgba(255,255,255,0.1)',
                            border: 'none',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}
                    >
                        <X size={20} color="#fff" />
                    </button>
                </div>
            </div>

            {/* Scanner container */}
            <div 
                id={scannerId} 
                style={{ 
                    width: '100%', 
                    height: '100%',
                    position: 'relative',
                    background: '#000'
                }} 
            />

            {/* Marco de escaneo */}
            <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                pointerEvents: 'none',
                zIndex: 5
            }}>
                <svg style={{ position: 'absolute', width: '100%', height: '100%' }}>
                    <defs>
                        <mask id="recepcion-mask">
                            <rect width="100%" height="100%" fill="white" />
                            <rect x="50%" y="50%" width="280" height="280" transform="translate(-140, -140)" fill="black" rx="16" />
                        </mask>
                    </defs>
                    <rect width="100%" height="100%" fill="rgba(0,0,0,0.7)" mask="url(#recepcion-mask)" />
                </svg>
                
                {/* Bordes del marco */}
                <div style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: 280,
                    height: 280,
                    borderRadius: 16
                }}>
                    <div style={{
                        position: 'absolute',
                        top: -2,
                        left: -2,
                        width: 40,
                        height: 40,
                        borderTop: '3px solid #3b82f6',
                        borderLeft: '3px solid #3b82f6',
                        borderTopLeftRadius: 12
                    }} />
                    <div style={{
                        position: 'absolute',
                        top: -2,
                        right: -2,
                        width: 40,
                        height: 40,
                        borderTop: '3px solid #3b82f6',
                        borderRight: '3px solid #3b82f6',
                        borderTopRightRadius: 12
                    }} />
                    <div style={{
                        position: 'absolute',
                        bottom: -2,
                        left: -2,
                        width: 40,
                        height: 40,
                        borderBottom: '3px solid #3b82f6',
                        borderLeft: '3px solid #3b82f6',
                        borderBottomLeftRadius: 12
                    }} />
                    <div style={{
                        position: 'absolute',
                        bottom: -2,
                        right: -2,
                        width: 40,
                        height: 40,
                        borderBottom: '3px solid #3b82f6',
                        borderRight: '3px solid #3b82f6',
                        borderBottomRightRadius: 12
                    }} />
                    
                    {/* Línea de escaneo animada */}
                    <div style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        height: 2,
                        background: 'linear-gradient(90deg, transparent, #3b82f6, transparent)',
                        animation: 'scanLine 2s ease-in-out infinite',
                        boxShadow: '0 0 10px rgba(59,130,246,0.5)'
                    }} />
                </div>
            </div>

            {/* Footer */}
            <div style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                padding: '40px 20px 30px 20px',
                background: 'linear-gradient(0deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0) 100%)',
                zIndex: 10
            }}>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 12 }}>
                    <button
                        onClick={toggleTorch}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8,
                            padding: '8px 20px',
                            background: torchEnabled ? '#3b82f6' : 'rgba(255,255,255,0.15)',
                            border: 'none',
                            borderRadius: 40,
                            color: torchEnabled ? '#fff' : '#fff',
                            cursor: 'pointer',
                            fontSize: 14,
                            fontWeight: 500,
                            backdropFilter: 'blur(10px)'
                        }}
                    >
                        <Zap size={16} />
                        {torchEnabled ? 'Linterna ON' : 'Linterna'}
                    </button>
                    <button
                        onClick={() => {
                            stopScanner();
                            setTimeout(startScanner, 200);
                        }}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8,
                            padding: '8px 20px',
                            background: 'rgba(255,255,255,0.15)',
                            border: 'none',
                            borderRadius: 40,
                            color: '#fff',
                            cursor: 'pointer',
                            fontSize: 14,
                            fontWeight: 500,
                            backdropFilter: 'blur(10px)'
                        }}
                    >
                        <Camera size={16} />
                        Reintentar
                    </button>
                </div>
                <p style={{
                    textAlign: 'center',
                    color: 'rgba(255,255,255,0.4)',
                    fontSize: 11,
                    marginTop: 16,
                    marginBottom: 0
                }}>
                    El código se escaneará automáticamente
                </p>
            </div>

            {/* Estado */}
            <div style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -180px)',
                background: 'rgba(0,0,0,0.6)',
                backdropFilter: 'blur(8px)',
                padding: '6px 14px',
                borderRadius: 40,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                zIndex: 10,
                whiteSpace: 'nowrap'
            }}>
                <div style={{
                    width: 8,
                    height: 8,
                    borderRadius: 4,
                    background: '#3b82f6',
                    animation: 'pulse 1.5s ease-in-out infinite'
                }} />
                <span style={{ color: '#fff', fontSize: 12 }}>
                    {isScanning ? 'Escaneando...' : 'Cámara lista'}
                </span>
            </div>

            <style>{`
                #${scannerId} {
                    width: 100%;
                    height: 100%;
                }
                #${scannerId} video {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                }
                @keyframes pulse {
                    0%, 100% { opacity: 1; }
                    50% { opacity: 0.3; }
                }
                @keyframes scanLine {
                    0% { top: 0; opacity: 0; }
                    50% { top: 100%; opacity: 1; }
                    100% { top: 0; opacity: 0; }
                }
            `}</style>
            <style>{`
                #${scannerId},
                #${scannerId} > div,
                #${scannerId} video,
                #${scannerId} canvas,
                #${scannerId} img {
                    width: 100% !important;
                    height: 100% !important;
                    background: transparent !important;
                }

                #${scannerId} * {
                    border: none !important;
                    box-shadow: none !important;
                }

                #reader__dashboard,
                #reader__header_message,
                #reader__scan_region {
                    background: transparent !important;
                    border: none !important;
                }

                #reader__scan_region img {
                    display: none !important;
                }
            `}</style>
        </div>
    );
}