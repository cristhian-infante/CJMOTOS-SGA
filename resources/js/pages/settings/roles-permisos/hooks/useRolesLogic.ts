export function useRolesLogic(data: any, setData: any) {
    const togglePermission = (permName: string) => {
        const current = [...data.permissions];
        const idx = current.indexOf(permName);
        if (idx > -1) current.splice(idx, 1);
        else current.push(permName);
        setData('permissions', current);
    };

    const toggleModule = (modulePerms: any[]) => {
        const permNames = modulePerms.map((p: any) => p.name);
        const allSelected = permNames.every((name: string) => data.permissions.includes(name));
        
        if (allSelected) {
            setData('permissions', data.permissions.filter(p => !permNames.includes(p)));
        } else {
            const newPerms = Array.from(new Set([...data.permissions, ...permNames]));
            setData('permissions', newPerms);
        }
    };

    return { togglePermission, toggleModule };
}