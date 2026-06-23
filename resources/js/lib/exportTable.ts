// lib/exportTable.ts
import * as XLSX from 'xlsx';

export const exportToExcel = (data: any[], nombreArchivo: string = 'exportacion') => {
    if (!data || data.length === 0) {
        alert('No hay datos para exportar');
        return;
    }

    // Crear hoja de cálculo
    const ws = XLSX.utils.json_to_sheet(data);

    // Ajustar ancho de columnas (opcional)
    const colWidths = Object.keys(data[0]).map(() => ({ wch: 20 }));
    ws['!cols'] = colWidths;

    // Crear libro y agregar la hoja
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Datos');

    // Exportar
    XLSX.writeFile(wb, `${nombreArchivo}.xlsx`);
};