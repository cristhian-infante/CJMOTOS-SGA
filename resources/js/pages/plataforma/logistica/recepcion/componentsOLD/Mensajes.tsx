// components/Mensajes.tsx
interface MensajesProps {
    mensajeExito: string | null;
    mensajeDebug: string | null;
}

export const Mensajes = ({ mensajeExito, mensajeDebug }: MensajesProps) => (
    <>
        {mensajeExito && (
            <div className="fixed bottom-20 left-1/2 -translate-x-1/2 transform rounded-lg bg-green-100 px-4 py-2 shadow-lg z-50">
                <span className="text-green-800">{mensajeExito}</span>
            </div>
        )}
        {mensajeDebug && (
            <div className="fixed top-20 left-1/2 -translate-x-1/2 transform rounded-lg bg-yellow-100 px-4 py-2 shadow-lg z-50">
                <span className="text-yellow-800">{mensajeDebug}</span>
            </div>
        )}
    </>
);