import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { X, Zap, ImageIcon } from 'lucide-react';

interface BarcodeScannerProps {
    onScanComplete: (code: string) => void;
    onClose: () => void;
    title?: string;
    subtitle?: string;
}

const beepSuccess = () => {
    try {
        const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.value = 900;
        osc.start();
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.12);
        osc.stop(ctx.currentTime + 0.12);
    } catch (err) {}
};

export function BarcodeScanner({ 
    onScanComplete, 
    onClose, 
    title = "Escanear LPN",
    subtitle = "Enfoca el código dentro del marco"
}: BarcodeScannerProps) {
    const [error, setError] = useState<string | null>(null);
    const [torchEnabled, setTorchEnabled] = useState(false);
    const [isScanning, setIsScanning] = useState(true);
    const scannerRef = useRef<Html5Qrcode | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const scannerId = 'barcode-scanner';
    const tempScannerId = 'temp-scanner';

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Crear un elemento temporal para el scanner de imagen
        const tempDiv = document.createElement('div');
        tempDiv.id = tempScannerId;
        tempDiv.style.position = 'absolute';
        tempDiv.style.top = '-9999px';
        tempDiv.style.left = '-9999px';
        document.body.appendChild(tempDiv);

        try {
            const tempScanner = new Html5Qrcode(tempScannerId);
            const decodedText = await tempScanner.scanFile(file, false);
            const code = decodedText.trim().toUpperCase();
            beepSuccess();
            await tempScanner.clear();
            document.body.removeChild(tempDiv);
            stopScanner();
            onScanComplete(code);
        } catch (err) {
            console.error('Error al leer imagen:', err);
            alert('No se pudo leer el código de la imagen. Intenta con otra.');
            await tempScanner?.clear();
            document.body.removeChild(tempDiv);
            // Reiniciar el scanner principal si es necesario
            if (!scannerRef.current) {
                startScanner();
            }
        }
        
        // Limpiar el input para poder seleccionar el mismo archivo nuevamente
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const startScanner = async () => {
        try {
            setError(null);
            setIsScanning(true);
            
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
                    qrbox: { width: 280, height: 280 },
                    aspectRatio: 1.777,
                },
                (decodedText) => {
                    const code = decodedText.trim().toUpperCase();
                    beepSuccess();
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
        if (!scannerRef.current) return;
        
        try {
            if (!torchEnabled) {
                await scannerRef.current.applyVideoConstraints({
                    advanced: [{ torch: true }] as any
                });
                setTorchEnabled(true);
            } else {
                await scannerRef.current.applyVideoConstraints({
                    advanced: [{ torch: false }] as any
                });
                setTorchEnabled(false);
            }
        } catch (err) {
            console.error('Error al controlar linterna:', err);
            alert('La linterna no está disponible en este dispositivo');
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
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: '#000',
            zIndex: 999999,
            overflow: 'hidden'
        }}>
            {/* Header */}
            <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                padding: '20px 20px 60px 20px',
                background: 'linear-gradient(180deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0) 100%)',
                zIndex: 20
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h2 style={{ color: '#fff', fontSize: 18, fontWeight: 600, margin: 0 }}>{title}</h2>
                    <button
                        onClick={handleClose}
                        style={{
                            width: 36,
                            height: 36,
                            borderRadius: 18,
                            background: 'rgba(255,255,255,0.2)',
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
                <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13, marginTop: 6, marginBottom: 0 }}>
                    {subtitle}
                </p>
            </div>

            {/* Scanner container */}
            <div 
                id={scannerId} 
                style={{ 
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    width: '100%',
                    height: '100%'
                }} 
            />

            {/* Marco de escaneo visual - solo decorativo */}
            <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                pointerEvents: 'none',
                zIndex: 15
            }}>
                <svg style={{ position: 'absolute', width: '100%', height: '100%' }}>
                    <defs>
                        <mask id="scanMask">
                            <rect width="100%" height="100%" fill="white" />
                            <rect x="50%" y="45%" width="260" height="260" transform="translate(-130, -130)" fill="black" rx="12" />
                        </mask>
                    </defs>
                    <rect width="100%" height="100%" fill="rgba(0,0,0,0.6)" mask="url(#scanMask)" />
                </svg>
                
                <div style={{
                    position: 'absolute',
                    top: '45%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: 260,
                    height: 260,
                    borderRadius: 12
                }}>
                    <div style={{
                        position: 'absolute',
                        top: -2,
                        left: -2,
                        width: 35,
                        height: 35,
                        borderTop: '3px solid #22d3ee',
                        borderLeft: '3px solid #22d3ee',
                        borderTopLeftRadius: 10
                    }} />
                    <div style={{
                        position: 'absolute',
                        top: -2,
                        right: -2,
                        width: 35,
                        height: 35,
                        borderTop: '3px solid #22d3ee',
                        borderRight: '3px solid #22d3ee',
                        borderTopRightRadius: 10
                    }} />
                    <div style={{
                        position: 'absolute',
                        bottom: -2,
                        left: -2,
                        width: 35,
                        height: 35,
                        borderBottom: '3px solid #22d3ee',
                        borderLeft: '3px solid #22d3ee',
                        borderBottomLeftRadius: 10
                    }} />
                    <div style={{
                        position: 'absolute',
                        bottom: -2,
                        right: -2,
                        width: 35,
                        height: 35,
                        borderBottom: '3px solid #22d3ee',
                        borderRight: '3px solid #22d3ee',
                        borderBottomRightRadius: 10
                    }} />
                </div>
            </div>

            {/* Footer con botones */}
            <div style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                padding: '30px 20px 40px 20px',
                background: 'linear-gradient(0deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0) 100%)',
                zIndex: 20
            }}>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 12 }}>
                    <button
                        onClick={toggleTorch}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8,
                            padding: '10px 24px',
                            background: torchEnabled ? '#22d3ee' : 'rgba(255,255,255,0.2)',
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
                        onClick={() => fileInputRef.current?.click()}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8,
                            padding: '10px 24px',
                            background: 'rgba(255,255,255,0.2)',
                            border: 'none',
                            borderRadius: 40,
                            color: '#fff',
                            cursor: 'pointer',
                            fontSize: 14,
                            fontWeight: 500,
                            backdropFilter: 'blur(10px)'
                        }}
                    >
                        <ImageIcon size={16} />
                        Galería
                    </button>
                </div>
                <p style={{
                    textAlign: 'center',
                    color: 'rgba(255,255,255,0.5)',
                    fontSize: 11,
                    marginTop: 16,
                    marginBottom: 0
                }}>
                    El código se escaneará automáticamente
                </p>
            </div>

            {/* Indicador de estado */}
            <div style={{
                position: 'absolute',
                top: '45%',
                left: '50%',
                transform: 'translate(-50%, -180px)',
                background: 'rgba(0,0,0,0.7)',
                backdropFilter: 'blur(8px)',
                padding: '6px 14px',
                borderRadius: 40,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                zIndex: 20,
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

            <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                hidden
                onChange={handleImageUpload}
            />

            <style>{`
                #${scannerId} {
                    position: absolute !important;
                    top: 0 !important;
                    left: 0 !important;
                    width: 100% !important;
                    height: 100% !important;
                    overflow: hidden !important;
                }
                #${scannerId} video {
                    width: 100% !important;
                    height: 100% !important;
                    object-fit: cover !important;
                }
                #${scannerId} > div {
                    background: transparent !important;
                }
                @keyframes pulse {
                    0%, 100% { opacity: 1; }
                    50% { opacity: 0.3; }
                }
                #reader__dashboard,
                #reader__header_message {
                    display: none !important;
                }
                #reader__scan_region {
                    background: transparent !important;
                    border: none !important;
                }
                #reader__scan_region img {
                    display: none !important;
                }
                #barcode-scanner video {
                    position: absolute !important;
                    inset: 0 !important;
                    z-index: 1 !important;
                }
                #barcode-scanner {
                    z-index: 1 !important;
                }
            `}</style>
        </div>
    );
}