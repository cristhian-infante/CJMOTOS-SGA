// resources/js/components/app-sidebar.tsx
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { usePermission } from '@/hooks/usePermission';
import { type NavItem } from '@/types';
import { Link } from '@inertiajs/react';
import {
    Archive,
    Barcode,
    Box,
    ClipboardList,
    Factory,
    Files,
    FileText,
    History,
    LayoutGrid,
    MapPin,
    PackageCheck,
    PackageSearch,
    Printer,
    QrCode,
    Receipt,
    Search,
    Settings2,
    ShieldAlert,
    ShieldCheck,
    ShoppingCart,
    Store,
    Tags,
    Truck,
    UserCircle,
    Users,
} from 'lucide-react';
import { useMemo } from 'react';
import AppLogo from './app-logo';

export function AppSidebar() {
    const { hasPerm } = usePermission();

    const mainNavItems: NavItem[] = useMemo(
        () =>
            [
                {
                    title: 'Panel de Control',
                    url: '/dashboard',
                    icon: LayoutGrid,
                    visible: hasPerm('dashboard.view'),
                },
                {
                    title: 'Inventario',
                    url: '#',
                    icon: Box,
                    visible: hasPerm(['productos.index', 'unidades-fisicas.index', 'categorias.index', 'marcas.index', 'kardex.index', /*'ajustes-stock.index'*/]),
                    items: [
                        { title: 'Productos', url: '/inventario/productos', icon: Box, visible: hasPerm('productos.index') },
                        { title: 'Unidades Físicas (VIN)', url: '/inventario/unidades-fisicas', icon: Archive, visible: hasPerm('unidades-fisicas.index'), },//por restructurar
                        { title: 'Categorías', url: '/inventario/categorias', icon: Tags, visible: hasPerm('categorias.index') },//culminado
                        { title: 'Marcas', url: '/inventario/marcas', icon: Factory, visible: hasPerm('marcas.index') },//culminado
                        { title: 'Kardex', url: '/inventario/kardex', icon: History, visible: hasPerm('kardex.index') },//culminado
                        // { title: 'Ajustes de Stock', url: '/inventario/ajustes', icon: ClipboardList, visible: hasPerm('ajustes-stock.index') },//pendiente
                    ].filter((item) => item.visible),
                },
                {
                    title: 'Logística y Almacén',
                    url: '#',
                    icon: MapPin,
                    visible: hasPerm(['ubicaciones.index', 'contenedores-lpn.index', 'recepcion.index', 'ubicar-lpn.index', 'extraer-lpn.index', 'dividir-lpn.index']),
                    items: [
                        { title: 'Ubicaciones', url: '/logistica/ubicaciones', icon: MapPin, visible: hasPerm('ubicaciones.index') },
                        { title: 'Cartones LPNs', url: '/logistica/contenedores-lpn', icon: PackageSearch, visible: hasPerm('contenedores-lpn.index') },
                        { title: 'Empacar Recepción', url: '/logistica/recepcion', icon: Barcode, visible: hasPerm('recepcion.index') },
                        { title: 'Ubicar LPN', url: '/logistica/funciones-lpn/ubicar-lpn', icon: Barcode, visible: hasPerm('funcion-lpn.ubicar') },
                        { title: 'Extraer LPN', url: '/logistica/funciones-lpn/extraer-lpn', icon: Barcode, visible: hasPerm('funcion-lpn.extraer') },
                        { title: 'Dividir LPN', url: '/logistica/funciones-lpn/dividir-lpn', icon: Barcode, visible: hasPerm('funcion-lpn.dividir') },
                        { title: 'Consultar LPN', url: '/logistica/consultar-lpn', icon: Search, visible: hasPerm('consultar-lpn.index') },
                    ].filter((item) => item.visible),
                },
                {
                    title: 'Operaciones',
                    url: '#',
                    icon: ShoppingCart,
                    visible: hasPerm(['transferencias.index', 'ordenesCompras.index', 'guias-remision.index']),
                    items: [
                        { title: 'Transferencias', url: '/operaciones/transferencias', icon: Truck, visible: hasPerm('transferencias.index') },
                        { title: 'Ord. de Compras', url: '/operaciones/ordenes-compras', icon: ShoppingCart, visible: hasPerm('ordenesCompras.index') },
                        { title: 'Guías de Remisión', url: '/operaciones/guias-remision', icon: FileText, visible: hasPerm('guias-remision.index') },
                    ].filter((item) => item.visible),
                },
                // {
                //     title: 'Atención al Cliente',
                //     url: '#',
                //     icon: ShieldAlert,
                //     visible: hasPerm(['garantias.index']),
                //     items: [
                //         { title: 'Gestión de Garantías', url: '/atencion/garantias', icon: ShieldCheck, visible: hasPerm('garantias.index') },
                //     ].filter((item) => item.visible),
                // },
                {
                    title: 'Personas y Contactos',
                    url: '#',
                    icon: Users,
                    visible: hasPerm(['clientes.index', 'proveedores.index', 'usuarios.index']),
                    items: [
                        { title: 'Clientes', url: '/personas/clientes', icon: UserCircle, visible: hasPerm('clientes.index') },
                        { title: 'Proveedores', url: '/personas/proveedores', icon: Factory, visible: hasPerm('proveedores.index') },
                        { title: 'Usuarios / Staff', url: '/personas/usuarios', icon: Users, visible: hasPerm('usuarios.index') },
                    ].filter((item) => item.visible),
                },
                {
                    title: 'Configuración del Sistema',
                    url: '#',
                    icon: Settings2,
                    visible: hasPerm(['sucursales.index', 'roles-permisos.index']),
                    items: [
                        { title: 'Sucursales', url: '/settings/sucursales', icon: Store, visible: hasPerm('sucursales.index') },
                        { title: 'Roles y Permisos', url: '/settings/roles-permisos', icon: ShieldCheck, visible: hasPerm('roles-permisos.index') },
                    ].filter((item) => item.visible),
                },
            ].filter((item) => item.visible),
        [hasPerm],
    );

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/dashboard" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupLabel>Plataforma</SidebarGroupLabel>
                    <NavMain items={mainNavItems} />
                </SidebarGroup>
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
