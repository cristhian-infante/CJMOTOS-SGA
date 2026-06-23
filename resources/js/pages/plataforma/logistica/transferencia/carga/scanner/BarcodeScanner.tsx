// components/logistica/lpn-trazabilidad/scanner/BarcodeScanner.tsx
import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { X, Zap, Camera } from 'lucide-react';

interface BarcodeScannerProps {
    onScanComplete: (code: string) => void;
    onClose: () => void;
}

export function BarcodeScanner({ onScanComplete, onClose }: BarcodeScannerProps) {
    const [error, setError] = useState<string | null>(null);
    const [torchEnabled, setTorchEnabled] = useState(false);
    const [isScanning, setIsScanning] = useState(true);
    const scannerRef = useRef<Html5Qrcode | null>(null);
    const scannerId = 'barcode-scanner';

    const startScanner = async () => {
        try {
            setError(null);
            setIsScanning(true);
            
            // Asegurar que el elemento existe y tiene tamaño
            const element = document.getElementById(scannerId);
            if (!element) {
                throw new Error('Elemento no encontrado');
            }
            
            const scanner = new Html5Qrcode(scannerId);
            scannerRef.current = scanner;
            
            // Configuración para mejor rendimiento
            await scanner.start(
                { facingMode: "environment" },
                {
                    fps: 30,
                    qrbox: { width: 350, height: 350 },
                    aspectRatio: 1.777,
                },
                (decodedText) => {
                    const code = decodedText.trim().toUpperCase();
                    stopScanner();
                    onScanComplete(code);
                },
                (err) => {
                    // Solo loguear errores, no mostrar al usuario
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
                    <h2 style={{ color: '#fff', fontSize: 18, fontWeight: 600, margin: 0 }}>Escanear LPN</h2>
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
                <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 13, marginTop: 6, marginBottom: 0 }}>
                    Enfoca el código dentro del marco
                </p>
            </div>

            {/* Scanner container - Asegurar que ocupa todo el espacio */}
            <div 
                id={scannerId} 
                style={{ 
                    width: '100%', 
                    height: '100%',
                    position: 'relative',
                    background: '#000'
                }} 
            />

            {/* Marco de escaneo - overlay con recorte */}
            <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                pointerEvents: 'none',
                zIndex: 5
            }}>
                {/* Fondo oscuro con recorte cuadrado */}
                <svg style={{ position: 'absolute', width: '100%', height: '100%' }}>
                    <defs>
                        <mask id="mask">
                            <rect width="100%" height="100%" fill="white" />
                            <rect x="50%" y="50%" width="280" height="280" transform="translate(-140, -140)" fill="black" rx="16" />
                        </mask>
                    </defs>
                    <rect width="100%" height="100%" fill="rgba(0,0,0,0.7)" mask="url(#mask)" />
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
                    {/* Esquinas */}
                    <div style={{
                        position: 'absolute',
                        top: -2,
                        left: -2,
                        width: 40,
                        height: 40,
                        borderTop: '3px solid #22d3ee',
                        borderLeft: '3px solid #22d3ee',
                        borderTopLeftRadius: 12
                    }} />
                    <div style={{
                        position: 'absolute',
                        top: -2,
                        right: -2,
                        width: 40,
                        height: 40,
                        borderTop: '3px solid #22d3ee',
                        borderRight: '3px solid #22d3ee',
                        borderTopRightRadius: 12
                    }} />
                    <div style={{
                        position: 'absolute',
                        bottom: -2,
                        left: -2,
                        width: 40,
                        height: 40,
                        borderBottom: '3px solid #22d3ee',
                        borderLeft: '3px solid #22d3ee',
                        borderBottomLeftRadius: 12
                    }} />
                    <div style={{
                        position: 'absolute',
                        bottom: -2,
                        right: -2,
                        width: 40,
                        height: 40,
                        borderBottom: '3px solid #22d3ee',
                        borderRight: '3px solid #22d3ee',
                        borderBottomRightRadius: 12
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
                            background: torchEnabled ? '#22d3ee' : 'rgba(255,255,255,0.15)',
                            border: 'none',
                            borderRadius: 40,
                            color: torchEnabled ? '#000' : '#fff',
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
                    background: '#22d3ee',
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
            `}
            </style>
            <style>
                {
                    `
                    html,
                    body {
                        margin: 0 !important;
                        padding: 0 !important;
                        overflow: hidden !important;
                        height: 100vh !important;
                    }

                    #root {
                        overflow: hidden !important;
                        height: 100vh !important;
                    }

                    #barcode-scanner {
                        overflow: hidden !important;
                    }

                    #reader {
                        overflow: hidden !important;
                    }

                    #reader__scan_region {
                        overflow: hidden !important;
                    }
                    `
                }
            </style>
        </div>
    );
}