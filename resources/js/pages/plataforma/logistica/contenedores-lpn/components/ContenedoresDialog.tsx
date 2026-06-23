import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState, useEffect } from "react";
import { router, usePage } from "@inertiajs/react";
import { toast } from "sonner";
import { usePermission } from "@/hooks/usePermission";

interface ContenedoresDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    sucursales: Array<{ id: number; nombre: string }>;
}

export const ContenedoresDialog = ({ open, onOpenChange, sucursales }: ContenedoresDialogProps) => {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        sucursal_id: "",
        tipo: "LPN",
        cantidad: 1,
    });
    const perms = usePermission();
    const canViewAll = perms.hasPerm("contenedores-lpn.view");
    const { auth, conenedoresData } = usePage().props as any;
    const userSucursalId = auth.user?.sucursal_id?.toString() || '';

    // Obtener el nombre de la sucursal del usuario
    const userSucursalNombre = sucursales.find(s => s.id.toString() === userSucursalId)?.nombre || '';

    // Filtrar sucursales según permisos
    const availableSucursales = canViewAll
        ? sucursales
        : sucursales.filter(s => s.id.toString() === userSucursalId);

    // Establecer la sucursal del usuario automáticamente cuando no tiene permisos
    useEffect(() => {
        if (open) {
            if (!canViewAll && userSucursalId) {
                setFormData(prev => ({
                    ...prev,
                    sucursal_id: userSucursalId
                }));
            } else if (canViewAll) {
                setFormData(prev => ({
                    ...prev,
                    sucursal_id: ""
                }));
            }
        }
    }, [open, canViewAll, userSucursalId]);

    // Resetear formulario al cerrar
    useEffect(() => {
        if (!open) {
            setFormData({
                sucursal_id: "",
                tipo: "LPN",
                cantidad: 1,
            });
        }
    }, [open]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.sucursal_id) {
            toast.error("Seleccione una sucursal");
            return;
        }

        setIsSubmitting(true);

        router.post(route("contenedores-lpn.store"), formData, {
            // Cambiar a false para forzar la recarga de datos
            preserveScroll: false,
            preserveState: false,
            onSuccess: () => {
                onOpenChange(false);
                setFormData({ sucursal_id: "", tipo: "LPN", cantidad: 1 });
            },
            onError: (errors) => {
                const errorMsg = Object.values(errors)[0] as string;
                toast.error(errorMsg || "Error al generar los contenedores");
            },
            onFinish: () => {
                setIsSubmitting(false);
            },
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <form onSubmit={handleSubmit}>
                    <DialogHeader>
                        <DialogTitle>Crear LPN / CTN</DialogTitle>
                        <DialogDescription>
                            Complete los datos para generar nuevos contenedores.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="py-4 space-y-4">
                        <div className="space-y-2">
                            <Label>Sucursal *</Label>
                            {!canViewAll ? (
                                <Input
                                    value={userSucursalNombre}
                                    disabled
                                    className="bg-muted"
                                />
                            ) : (
                                <Select
                                    value={formData.sucursal_id}
                                    onValueChange={(value) => setFormData({ ...formData, sucursal_id: value })}
                                    disabled={isSubmitting}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Seleccione una sucursal" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {availableSucursales.map((s) => (
                                            <SelectItem key={s.id} value={s.id.toString()}>
                                                {s.nombre}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            )}
                            {!canViewAll && (
                                <p className="text-xs text-muted-foreground">
                                    Solo puedes crear contenedores en tu sucursal asignada
                                </p>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label>Tipo *</Label>
                            <div className="flex gap-4">
                                <label className="flex items-center gap-2">
                                    <input
                                        type="radio"
                                        value="LPN"
                                        checked={formData.tipo === "LPN"}
                                        onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
                                        disabled={isSubmitting}
                                    />
                                    LPN
                                </label>
                                <label className="flex items-center gap-2">
                                    <input
                                        type="radio"
                                        value="CTN"
                                        checked={formData.tipo === "CTN"}
                                        onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
                                        disabled={isSubmitting}
                                    />
                                    CTN
                                </label>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Cantidad *</Label>
                            <Input
                                type="number"
                                min="1"
                                max="100"
                                value={formData.cantidad}
                                onChange={(e) => setFormData({ ...formData, cantidad: parseInt(e.target.value) || 1 })}
                                disabled={isSubmitting}
                            />
                        </div>
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? "Creando..." : "Crear"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};