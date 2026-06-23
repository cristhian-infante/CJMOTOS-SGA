import Select from "react-select";
import { Producto } from "../../../types/transferencia-create";

interface Props {
    productos: Producto[];
    value?: Producto | null;
    onChange: (producto: Producto | null) => void;
}

export default function ProductoSelect({
    productos,
    value,
    onChange,
}: Props) {
    const options = productos.map((producto) => ({
        value: producto.id,
        label: `${producto.codigo_sku} - ${producto.nombre}`,
        producto,
    }));

    const selectedOption = value
        ? {
            value: value.id,
            label: `${value.codigo_sku} - ${value.nombre}`,
            producto: value,
        }
        : null;

    // Estilos para soportar light/dark mode
    const customStyles = {
        control: (base: any, state: any) => ({
            ...base,
            backgroundColor: 'var(--background)',
            borderColor: state.isFocused ? 'var(--primary)' : 'var(--border)',
            '&:hover': {
                borderColor: 'var(--primary)',
            },
        }),
        menu: (base: any) => ({
            ...base,
            backgroundColor: 'var(--background)',
            border: '1px solid var(--border)',
        }),
        option: (base: any, state: any) => ({
            ...base,
            backgroundColor: state.isFocused ? 'var(--accent)' : 'var(--background)',
            color: 'var(--foreground)',
            '&:active': {
                backgroundColor: 'var(--accent)',
            },
        }),
        singleValue: (base: any) => ({
            ...base,
            color: 'var(--foreground)',
        }),
        input: (base: any) => ({
            ...base,
            color: 'var(--foreground)',
        }),
        placeholder: (base: any) => ({
            ...base,
            color: 'var(--muted-foreground)',
        }),
    };

    return (
        <Select
            placeholder="Buscar producto..."
            isClearable
            isSearchable
            options={options}
            value={selectedOption}
            onChange={(option) => onChange(option?.producto ?? null)}
            noOptionsMessage={() => "No se encontraron productos"}
            styles={customStyles}
            className="react-select-container"
            classNamePrefix="react-select"
        />
    );
}