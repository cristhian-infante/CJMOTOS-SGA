// resources/js/components/app-logo-icon.tsx

import { SVGAttributes, useEffect, useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL;

interface AppLogoIconProps extends SVGAttributes<SVGElement> {
    isDark?: boolean;
}

export default function AppLogoIcon() {
    return (
        <img
            className="size-8 object-contain"
            src={`${API_URL}/storage/images/sistema/ico.png`}
            alt="Logo"
        />
    );
}