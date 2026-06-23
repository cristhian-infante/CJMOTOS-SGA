import { useEffect, useState } from "react";
import axios from "axios";

import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";

import { BarcodeScanner } from "../scanner/BarcodeScanner";

import BusquedaLpn from "./BusquedaLpn";
import LpnEncontradoCard from "./LpnEncontradoCard";
import ListaLpnsSeleccionados from "./ListaLpnsSeleccionados";

import { TransferenciaCargaDetalle } from "../../types/transferencia-carga";

interface LpnCarga {
    lpn_id: number;
    codigo_lpn: string;
    cantidad: number;
    lote_id?: number | null;
    unidad_fisica_id?: number | null;
}

interface Props {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    detalle: TransferenciaCargaDetalle | null;
    codigoTransferencia: string;
    cargas: Record<number, LpnCarga[]>;
    setCargas: React.Dispatch<
        React.SetStateAction<
            Record<number, LpnCarga[]>
        >
    >;
}

export default function CargarProductoDrawer({
    open,
    onOpenChange,
    detalle,
    codigoTransferencia,
    cargas,
    setCargas,
}: Props) {
    const [codigoLpn, setCodigoLpn] =
        useState("");

    const [showScanner, setShowScanner] =
        useState(false);

    const [loading, setLoading] =
        useState(false);

    const [lpnEncontrado, setLpnEncontrado] =
        useState<any>(null);

    const [errorBusqueda, setErrorBusqueda] =
        useState<string | null>(null);

    useEffect(() => {
        setCodigoLpn("");
        setLpnEncontrado(null);
        setErrorBusqueda(null);
    }, [detalle?.id]);

    if (!detalle) return null;

    const lpnsProducto =
        cargas[detalle.id] || [];

    const totalCargado =
        lpnsProducto.reduce(
            (acc, item) =>
                acc + Number(item.cantidad),
            0
        );

    const pendiente =
        Number(detalle.cantidad_solicitada) -
        totalCargado;

    const buscarLpn = async (
        codigo?: string
    ) => {
        const lpn = codigo || codigoLpn;

        if (!lpn) return;

        try {
            setLoading(true);

            setErrorBusqueda(null);

            setLpnEncontrado(null);

            const response = await axios.get(
                route(
                    "transferencias.buscar_lpn",
                    {
                        codigo_transferencia:
                            codigoTransferencia,

                        codigo_lpn: lpn,

                        producto_id:
                            detalle.producto_id,
                    }
                )
            );

            setLpnEncontrado(
                response.data
            );
        } catch (error: any) {
            setLpnEncontrado(null);

            setErrorBusqueda(
                error.response?.data
                    ?.message ||
                "Error al buscar LPN"
            );
        } finally {
            setLoading(false);
        }
    };

    const agregarLpn = () => {
        if (!lpnEncontrado) return;

        const actuales =
            cargas[detalle.id] || [];

        const yaExiste =
            actuales.some(
                (item) =>
                    item.lpn_id ===
                    lpnEncontrado.lpn.id
            );

        if (yaExiste) {
            setErrorBusqueda(
                "Este LPN ya fue agregado."
            );
            return;
        }

        const totalActual =
            actuales.reduce(
                (acc, item) =>
                    acc +
                    Number(
                        item.cantidad
                    ),
                0
            );

        const nuevoTotal =
            totalActual +
            Number(
                lpnEncontrado.cantidad
            );

        if (
            nuevoTotal >
            Number(
                detalle.cantidad_solicitada
            )
        ) {
            setErrorBusqueda(
                "La cantidad excede lo solicitado."
            );

            return;
        }

        const nuevasCargas = [
            ...actuales,
            {
                lpn_id:
                    lpnEncontrado.lpn.id,

                codigo_lpn:
                    lpnEncontrado.lpn
                        .codigo_lpn,

                cantidad:
                    Number(
                        lpnEncontrado.cantidad
                    ),

                lote_id:
                    lpnEncontrado.lote_id,

                unidad_fisica_id:
                    lpnEncontrado.unidad_fisica_id,
            },
        ];

        setCargas((prev) => ({
            ...prev,
            [detalle.id]:
                nuevasCargas,
        }));

        setCodigoLpn("");
        setLpnEncontrado(null);
        setErrorBusqueda(null);

        const totalFinal =
            nuevasCargas.reduce(
                (acc, item) =>
                    acc +
                    Number(
                        item.cantidad
                    ),
                0
            );

        if (
            totalFinal ===
            Number(
                detalle.cantidad_solicitada
            )
        ) {
            onOpenChange(false);
        }
    };

    const quitarLpn = (
        lpnId: number
    ) => {
        setCargas((prev) => ({
            ...prev,

            [detalle.id]:
                (
                    prev[
                    detalle.id
                    ] || []
                ).filter(
                    (item) =>
                        item.lpn_id !==
                        lpnId
                ),
        }));
    };

    return (
        <>
            <Sheet
                open={open}
                onOpenChange={
                    onOpenChange
                }
            >
                <SheetContent
                    side="right"
                    className="w-full sm:max-w-xl overflow-y-auto"
                >
                    <SheetHeader>
                        <SheetTitle>
                            Cargar Producto
                        </SheetTitle>
                    </SheetHeader>

                    <div className="mt-6 space-y-6">

                        <div>
                            <h3 className="text-lg font-semibold">
                                {
                                    detalle.producto
                                }
                            </h3>

                            <p className="text-sm text-muted-foreground">
                                {detalle.sku}
                            </p>
                        </div>

                        <div className="grid grid-cols-3 gap-4 rounded-lg border p-4">
                            <div>
                                <p className="text-xs text-muted-foreground">
                                    Solicitado
                                </p>

                                <p className="text-lg font-semibold">
                                    {
                                        detalle.cantidad_solicitada
                                    }
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-muted-foreground">
                                    Cargado
                                </p>

                                <p className="text-lg font-semibold text-green-600">
                                    {
                                        totalCargado
                                    }
                                </p>
                            </div>

                            <div>
                                <p className="text-xs text-muted-foreground">
                                    Pendiente
                                </p>

                                <p className="text-lg font-semibold text-orange-600">
                                    {
                                        pendiente
                                    }
                                </p>
                            </div>
                        </div>

                        <BusquedaLpn
                            codigoLpn={
                                codigoLpn
                            }
                            setCodigoLpn={
                                setCodigoLpn
                            }
                            onBuscar={() =>
                                buscarLpn()
                            }
                            onEscanear={() =>
                                setShowScanner(
                                    true
                                )
                            }
                            loading={
                                loading
                            }
                            error={
                                errorBusqueda
                            }
                        />

                        <LpnEncontradoCard
                            lpnEncontrado={
                                lpnEncontrado
                            }
                            onAgregar={
                                agregarLpn
                            }
                        />

                        <ListaLpnsSeleccionados
                            lpns={
                                lpnsProducto
                            }
                            onRemove={
                                quitarLpn
                            }
                        />

                    </div>
                </SheetContent>
            </Sheet>

            {showScanner && (
                <BarcodeScanner
                    onClose={() =>
                        setShowScanner(
                            false
                        )
                    }
                    onScanComplete={(
                        codigo
                    ) => {
                        setCodigoLpn(
                            codigo
                        );

                        setShowScanner(
                            false
                        );

                        buscarLpn(
                            codigo
                        );
                    }}
                />
            )}
        </>
    );
}