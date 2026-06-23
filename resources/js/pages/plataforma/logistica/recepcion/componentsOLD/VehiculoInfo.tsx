// components/VehiculoInfo.tsx
interface VehiculoInfoProps {
    esVehiculo: boolean;
}

export const VehiculoInfo = ({ esVehiculo }: VehiculoInfoProps) => {
    if (!esVehiculo) return null;
    
    return (
        <div className="w-full max-w-md text-center">
            <p className="text-sm text-gray-500">Escanea un LPN VACÍO para asignar el vehículo</p>
        </div>
    );
};