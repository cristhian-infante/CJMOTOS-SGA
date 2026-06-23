// components/logistica/recepcion/components-scanner/ScannerModal.tsx
import { BarcodeScanner } from './BarcodeScanner';

interface ScannerModalProps {
    isOpen: boolean;
    onClose: () => void;
    onScanSuccess: (decodedText: string) => void;
    title: string;
    subtitle: string;
    scannedItemName?: string | null;
}

export const ScannerModal = ({ 
    isOpen, 
    onClose, 
    onScanSuccess, 
    title, 
    subtitle, 
    scannedItemName 
}: ScannerModalProps) => {
    
    if (!isOpen) return null;

    const handleScanComplete = (code: string) => {
        onScanSuccess(code);
    };

    return (
        <BarcodeScanner
            onScanComplete={handleScanComplete}
            onClose={onClose}
            title={title}
            subtitle={subtitle}
        />
    );
};