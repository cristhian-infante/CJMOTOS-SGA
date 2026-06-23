import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Camera } from 'lucide-react';
import { BarcodeScanner } from './BarcodeScanner';

interface ScanInputAutoProps {
    onChange: (value: string) => void;
    onSubmit: (value: string) => void;
    placeholder?: string;
    disabled?: boolean;
}

export function ScanInputAuto({ 
    onChange, 
    onSubmit, 
    placeholder = "Ingrese o escanee el código", 
    disabled = false 
}: ScanInputAutoProps) {
    const [value, setValue] = useState('');
    const [showScanner, setShowScanner] = useState(false);

    const handleSubmit = () => {
        if (value.trim()) {
            onSubmit(value.trim());
        }
    };

    const handleScanComplete = (scannedValue: string) => {
        setValue(scannedValue);
        onChange(scannedValue);
        setShowScanner(false);
        // Auto-submit después del escaneo
        onSubmit(scannedValue);
    };

    return (
        <>
            <div className="flex gap-2">
                <div className="flex-1">
                    <Input
                        type="text"
                        value={value}
                        onChange={(e) => {
                            setValue(e.target.value);
                            onChange(e.target.value);
                        }}
                        onKeyPress={(e) => e.key === 'Enter' && handleSubmit()}
                        placeholder={placeholder}
                        disabled={disabled}
                        className="font-mono"
                    />
                </div>
                <Button 
                    type="button" 
                    onClick={() => setShowScanner(true)}
                    variant="outline"
                    disabled={disabled}
                >
                    <Camera className="h-4 w-4" />
                </Button>
                <Button 
                    type="button" 
                    onClick={handleSubmit}
                    disabled={disabled || !value.trim()}
                >
                    <Search className="h-4 w-4" />
                </Button>
            </div>

            {showScanner && (
                <BarcodeScanner 
                    onScanComplete={handleScanComplete}
                    onClose={() => setShowScanner(false)}
                />
            )}
        </>
    );
}