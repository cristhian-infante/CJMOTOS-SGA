import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AppLayout from '@/layouts/app-layout';
import { useConfirmStore } from '@/stores/useConfirmStore';
import { BreadcrumbItem } from '@/types';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { ChevronRight, Check, Loader2, Save, Search, ShieldAlert, Trash2, X, ChevronDown } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

// Imports locales
import { CreateRoleModal } from './components/CreateRoleModal';
import { EditableTitle } from './components/EditableTitle';
import { PermissionCard } from './components/PermissionCard';
import { RoleItem } from './components/RoleItem';
import { useRolesLogic } from './hooks/useRolesLogic';
import { MODULE_TRANSLATIONS } from './utils/constants';
import { usePermission } from '@/hooks/usePermission';
import { MobilePermissionCard } from './components/MobilePermissionCard';

interface Role {
    id: number;
    name: string;
    permissions: Array<{ name: string }>;
}

interface RolesPermisosIndexProps {
    roles: Role[];
    permissionsGrouped: any;
}

export default function RolesPermisosIndex({ roles, permissionsGrouped }: RolesPermisosIndexProps) {
    const [selectedRoleId, setSelectedRoleId] = useState(roles[0]?.id);
    const [isEditingName, setIsEditingName] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [expandedModules, setExpandedModules] = useState<string[]>([]);
    const [mobileRoleSelectOpen, setMobileRoleSelectOpen] = useState(false);

    const confirm = useConfirmStore((state) => state.confirm);
    const { flash } = usePage().props as any;
    const selectedRole = useMemo(() => roles.find((r) => r.id === selectedRoleId), [roles, selectedRoleId]);

    const { data, setData, post, processing } = useForm({
        name: '',
        permissions: [],
    });

    const { togglePermission, toggleModule } = useRolesLogic(data, setData);
    const { hasPerm } = usePermission();

    useEffect(() => {
        if (selectedRole) {
            setData({ name: selectedRole.name, permissions: selectedRole.permissions.map((p: any) => p.name) });
            setIsEditingName(false);
        }
    }, [selectedRole]);

    useEffect(() => {
        if (flash?.success) toast.success('Éxito', { description: flash.success });
        if (flash?.error) toast.error('Error', { description: flash.error });
    }, [flash]);

    useEffect(() => {
        if (selectedRoleId && !roles.find(r => r.id === selectedRoleId)) {
            if (roles.length > 0) {
                setSelectedRoleId(roles[0].id);
            } else {
                setSelectedRoleId(null);
            }
        }
    }, [roles, selectedRoleId]);

    const isDirty = useMemo(() => {
        if (!selectedRole) return false;
        const nameChanged = data.name !== selectedRole.name;
        const originalPerms = selectedRole.permissions
            .map((p) => p.name)
            .sort()
            .join(',');
        const currentPerms = [...data.permissions].sort().join(',');
        return nameChanged || originalPerms !== currentPerms;
    }, [data, selectedRole]);

    const filteredRoles = useMemo(() => roles.filter((r) => r.name.toLowerCase().includes(searchTerm.toLowerCase())), [roles, searchTerm]);

    const handleUpdate = () =>
        post(route('roles-permisos.update', selectedRole.id), {
            preserveScroll: true,
            onSuccess: () => setIsEditingName(false),
        });

    const handleCancel = () => {
        if (selectedRole) {
            setData({
                name: selectedRole.name,
                permissions: selectedRole.permissions.map((p: any) => p.name)
            });
            setIsEditingName(false);
        }
    };

    const handleBulkDelete = () => {
        confirm({
            title: '¿Eliminar roles seleccionados?',
            message: `Estás a punto de eliminar ${selectedIds.length} roles. Esta acción no se puede deshacer.`,
            onConfirm: () => {
                router.delete(route('roles-permisos.bulk-destroy'), {
                    data: { ids: selectedIds },
                    onSuccess: () => {
                        if (selectedRoleId && selectedIds.includes(selectedRoleId)) {
                            const remainingRoles = roles.filter(r => !selectedIds.includes(r.id));
                            if (remainingRoles.length > 0) {
                                setSelectedRoleId(remainingRoles[0].id);
                            } else {
                                setSelectedRoleId(null);
                            }
                        }
                        setSelectedIds([]);
                    },
                });
            },
        });
    };

    const handleRoleDeleted = (deletedRoleId: number) => {
        if (selectedRoleId === deletedRoleId) {
            const remainingRoles = roles.filter(r => r.id !== deletedRoleId);
            if (remainingRoles.length > 0) {
                setSelectedRoleId(remainingRoles[0].id);
            } else {
                setSelectedRoleId(null);
            }
        }
    };

    const toggleModuleMobile = (moduleName: string) => {
        setExpandedModules(prev =>
            prev.includes(moduleName)
                ? prev.filter(m => m !== moduleName)
                : [...prev, moduleName]
        );
    };

    const breadCrumbs: BreadcrumbItem[] = [
        { title: 'Panel de Control', href: route('dashboard') },
        { title: 'Roles y Permisos', href: '/settings/roles-permisos' },
    ];

    return (
        <AppLayout breadcrumbs={breadCrumbs}>
            <Head title="Gestión de Accesos" />
            <div className="min-h-screen bg-zinc-50 p-3 md:p-6 dark:bg-[#09090b]">
                <div className="mx-auto max-w-[1600px]">
                    {/* Header */}
                    <div className="mb-4 flex items-center justify-between rounded-lg border bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900/50">
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                            <ShieldAlert size={18} className="text-zinc-500 shrink-0" />
                            <div className="flex-1 min-w-0" onClick={() => setIsEditingName(true)}>
                                <EditableTitle
                                    isEditing={isEditingName}
                                    value={data.name}
                                    onChange={(val) => setData('name', val)}
                                    onBlur={() => setIsEditingName(false)}
                                />
                            </div>
                        </div>
                        <div className="flex gap-1 shrink-0">
                            {isDirty && (
                                <>
                                    <Button
                                        onClick={handleCancel}
                                        size="sm"
                                        variant="outline"
                                        className="h-7 px-2 text-[9px] font-bold uppercase hover:bg-red-50 hover:text-red-600"
                                    >
                                        <X size={12} className="mr-1" /> Cancelar
                                    </Button>
                                    <Button
                                        disabled={processing}
                                        onClick={handleUpdate}
                                        size="sm"
                                        className="h-7 px-2 text-[9px] font-bold uppercase bg-blue-600 hover:bg-blue-700 text-white"
                                    >
                                        {processing ? <Loader2 size={12} className="animate-spin" /> : <Save size={12} className="mr-1" />}
                                        Guardar
                                    </Button>
                                </>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-col gap-4 lg:flex-row">
                        {/* Sidebar Desktop */}
                        <aside className="hidden w-80 lg:block">
                            <div className="space-y-3">
                                <div className="flex gap-2">
                                    <CreateRoleModal />
                                    {hasPerm('roles-permisos.delete') && selectedIds.length > 0 && (
                                        <Button variant="destructive" size="default" className="flex-1 h-9 text-[10px] font-bold uppercase" onClick={handleBulkDelete}>
                                            <Trash2 size={14} className="mr-2" />
                                            Eliminar ({selectedIds.length})
                                        </Button>
                                    )}
                                </div>

                                <div className="relative">
                                    <Search className="absolute top-2.5 left-3 h-4 w-4 text-zinc-400" />
                                    <Input
                                        placeholder="Filtrar roles..."
                                        className="pl-9"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                    />
                                </div>

                                <div className="max-h-[calc(100vh-250px)] space-y-1 overflow-y-auto rounded-lg border bg-white p-2 dark:border-zinc-800 dark:bg-zinc-900/50">
                                    {filteredRoles.map((role) => (
                                        <RoleItem
                                            key={role.id}
                                            role={role}
                                            isSelected={selectedRoleId === role.id}
                                            onSelect={() => setSelectedRoleId(role.id)}
                                            isBulkSelected={selectedIds.includes(role.id)}
                                            onBulkToggle={(val) => {
                                                setSelectedIds((prev) => (val ? [...prev, role.id] : prev.filter((id) => id !== role.id)));
                                            }}
                                            onRoleDeleted={handleRoleDeleted}
                                        />
                                    ))}
                                </div>
                            </div>
                        </aside>

                        {/* Main Content */}
                        <main className="min-w-0 flex-1">
                            {/* Versión Escritorio - Tabs */}
                            <div className="hidden lg:block">
                                <Tabs defaultValue={Object.keys(permissionsGrouped)[0]}>
                                    <TabsList className="mb-6 h-auto flex-wrap justify-start gap-2 rounded-none border-b bg-transparent pb-2">
                                        {Object.keys(permissionsGrouped).map((mod) => (
                                            <TabsTrigger
                                                key={mod}
                                                value={mod}
                                                className="text-[10px] font-bold uppercase border-b-2 border-transparent data-[state=active]:border-blue-600 data-[state=active]:bg-transparent data-[state=active]:text-blue-600 dark:data-[state=active]:border-blue-500 dark:data-[state=active]:text-blue-500"
                                            >
                                                {MODULE_TRANSLATIONS[mod] || mod}
                                            </TabsTrigger>
                                        ))}
                                    </TabsList>

                                    {Object.entries(permissionsGrouped).map(([module, perms]: [string, any]) => (
                                        <TabsContent key={module} value={module}>
                                            {hasPerm('roles-permisos.edit') && (
                                                <div className="mb-4 flex justify-end">
                                                    <Button variant="ghost" className="text-[9px] font-black" onClick={() => toggleModule(perms)}>
                                                        MARCAR TODO EL MÓDULO
                                                    </Button>
                                                </div>
                                            )}
                                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                                                {perms.map((perm) => (
                                                    <PermissionCard
                                                        key={perm.id}
                                                        permName={perm.name}
                                                        active={data.permissions.includes(perm.name)}
                                                        onToggle={() => togglePermission(perm.name)}
                                                    />
                                                ))}
                                            </div>
                                        </TabsContent>
                                    ))}
                                </Tabs>
                            </div>

                            {/* Versión Móvil - Acordeón */}
                            {/* Versión Móvil - Acordeón */}
                            <div className="lg:hidden space-y-3">
                                {/* Botón Nuevo Rol y Eliminación Masiva */}
                                <div className="flex gap-2">
                                    <CreateRoleModal />
                                    {hasPerm('roles-permisos.delete') && selectedIds.length > 0 && (
                                        <Button
                                            variant="destructive"
                                            size="default"
                                            className="flex-1 h-9 text-[10px] font-bold uppercase"
                                            onClick={handleBulkDelete}
                                        >
                                            <Trash2 size={14} className="mr-2" />
                                            Eliminar ({selectedIds.length})
                                        </Button>
                                    )}
                                </div>

                                {/* Lista de roles compacta en móvil */}
                                <div className="rounded-lg border bg-white dark:border-zinc-800 dark:bg-zinc-900/50 overflow-hidden">
                                    <div className="max-h-64 overflow-y-auto divide-y divide-zinc-100 dark:divide-zinc-800">
                                        {filteredRoles.map((role) => (
                                            <RoleItem
                                                key={role.id}
                                                role={role}
                                                isSelected={selectedRoleId === role.id}
                                                onSelect={() => setSelectedRoleId(role.id)}
                                                isBulkSelected={selectedIds.includes(role.id)}
                                                onBulkToggle={(val) => {
                                                    setSelectedIds((prev) => (val ? [...prev, role.id] : prev.filter((id) => id !== role.id)));
                                                }}
                                                onRoleDeleted={handleRoleDeleted}
                                            />
                                        ))}
                                    </div>
                                </div>

                                {/* Permisos en Acordeón - Versión Mejorada para Móvil */}
                                <div className="space-y-2">
                                    {Object.entries(permissionsGrouped).map(([module, perms]: [string, any]) => {
                                        const isExpanded = expandedModules.includes(module);
                                        const modulePermNames = perms.map((p: any) => p.name);
                                        const selectedCount = data.permissions.filter(p => modulePermNames.includes(p)).length;
                                        const allSelected = selectedCount === perms.length;

                                        return (
                                            <div key={module} className="rounded-lg border bg-white dark:border-zinc-800 dark:bg-zinc-900/50 overflow-hidden">
                                                {/* Cabecera del módulo */}
                                                <div
                                                    onClick={() => toggleModuleMobile(module)}
                                                    className="flex w-full items-center justify-between gap-2 p-3 text-left transition-colors cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                                                >
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center gap-2">
                                                            <div className={cn(
                                                                "w-2 h-2 rounded-full",
                                                                selectedCount === perms.length ? "bg-green-500" : selectedCount > 0 ? "bg-blue-500" : "bg-zinc-300"
                                                            )} />
                                                            <h3 className="text-[12px] font-black uppercase truncate">
                                                                {MODULE_TRANSLATIONS[module] || module}
                                                            </h3>
                                                        </div>
                                                        <div className="flex items-center gap-2 mt-0.5 ml-3.5">
                                                            <span className="text-[9px] text-zinc-500">
                                                                {selectedCount}/{perms.length}
                                                            </span>
                                                            <div className="flex-1 h-1 bg-zinc-100 dark:bg-zinc-700 rounded-full overflow-hidden">
                                                                <div
                                                                    className="h-full bg-blue-500 rounded-full transition-all duration-300"
                                                                    style={{ width: `${(selectedCount / perms.length) * 100}%` }}
                                                                />
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-1 shrink-0">
                                                        {hasPerm('roles-permisos.edit') && (
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                className="h-8 px-2 text-[9px] font-black"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    toggleModule(perms);
                                                                }}
                                                            >
                                                                {allSelected ? 'DESMARCAR' : 'MARCAR'}
                                                            </Button>
                                                        )}
                                                        <ChevronRight className={cn(
                                                            "h-4 w-4 transition-transform duration-200 shrink-0 text-zinc-400",
                                                            isExpanded && "rotate-90"
                                                        )} />
                                                    </div>
                                                </div>

                                                {/* Lista de permisos del módulo */}
                                                {isExpanded && (
                                                    <div className="border-t p-2 dark:border-zinc-800">
                                                        {perms.map((perm) => (
                                                            <MobilePermissionCard
                                                                key={perm.id}
                                                                permName={perm.name}
                                                                active={data.permissions.includes(perm.name)}
                                                                onToggle={() => togglePermission(perm.name)}
                                                            />
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </main>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}