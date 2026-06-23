import AppLayout from "@/layouts/app-layout";
import { Head } from "@inertiajs/react";
import { useMemo, useState } from "react";
import axios from "axios";

import { BreadcrumbItem } from "@/types";

import {
    TransferenciaCargaDetalle,
    TransferenciaCargaProps,
} from "./types/transferencia-carga";

import ResumenTransferenciaCard from "./carga/components/ResumenTransferenciaCard";
import ProgresoTransferenciaCard from "./carga/components/ProgresoTransferenciaCard";
import ListaProductosPendientes from "./carga/components/ListaProductosPendientes";
import CargarProductoDrawer from "./carga/components/CargarProductoDrawer";

import { Button } from "@/components/ui/button";

export default function CargaTransferencias({
    transferencia,
    detalles,
}: TransferenciaCargaProps) {

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: "Dashboard",
            href: route("dashboard"),
        },
        {
            title: "Transferencias",
            href: route("transferencias.index"),
        },
        {
            title: "Carga de unidades",
            href: "#",
        },
    ];

    const [drawerOpen, setDrawerOpen] =
        useState(false);

    const [
        detalleSeleccionado,
        setDetalleSeleccionado,
    ] =
        useState<TransferenciaCargaDetalle | null>(
            null
        );

    const [guardando, setGuardando] =
        useState(false);

    const [cargas, setCargas] = useState<
        Record<
            number,
            {
                lpn_id: number;
                codigo_lpn: string;
                cantidad: number;
                lote_id?: number | null;
                unidad_fisica_id?: number | null;
            }[]
        >
    >({});

    const totalSolicitado = useMemo(
        () =>
            detalles.reduce(
                (total, item) =>
                    total +
                    Number(item.cantidad_solicitada),
                0
            ),
        [detalles]
    );

    const totalCargado = useMemo(() => {

        return Object.values(cargas)
            .flat()
            .reduce(
                (total, item) =>
                    total +
                    Number(item.cantidad),
                0
            );

    }, [cargas]);

    const guardarTransferencia =
        async () => {

            try {

                setGuardando(true);

                await axios.post(
                    route(
                        "transferencias.guardar_carga",
                        transferencia.codigo_transferencia
                    ),
                    {
                        cargas,
                    }
                );

                window.location.href =
                    route(
                        "transferencias.show",
                        transferencia.codigo_transferencia
                    );

            } catch (error) {

                console.error(error);

            } finally {

                setGuardando(false);

            }

        };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>

            <Head
                title={`Carga - ${transferencia.codigo_transferencia}`}
            />

            <div className="space-y-6 p-6">

                <ResumenTransferenciaCard
                    transferencia={
                        transferencia
                    }
                />

                <ProgresoTransferenciaCard
                    totalSolicitado={
                        totalSolicitado
                    }
                    totalCargado={
                        totalCargado
                    }
                />

                <ListaProductosPendientes
                    detalles={detalles}
                    cargas={cargas}
                    onCargar={(detalle) => {

                        setDetalleSeleccionado(
                            detalle
                        );

                        setDrawerOpen(true);

                    }}
                />

                <div className="flex justify-end">

                    <Button
                        size="lg"
                        disabled={
                            guardando ||
                            Object.keys(cargas)
                                .length === 0
                        }
                        onClick={
                            guardarTransferencia
                        }
                    >
                        {guardando
                            ? "Guardando..."
                            : "Finalizar carga"}
                    </Button>

                </div>

                <CargarProductoDrawer
                    open={drawerOpen}
                    onOpenChange={
                        setDrawerOpen
                    }
                    detalle={
                        detalleSeleccionado
                    }
                    codigoTransferencia={
                        transferencia.codigo_transferencia
                    }
                    cargas={cargas}
                    setCargas={setCargas}
                />

            </div>

        </AppLayout>
    );
}