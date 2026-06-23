<?php

namespace App\Helpers;

use Illuminate\Support\Facades\Storage;

class ImageHelper
{
    /**
     * Tipos de productos y sus rutas relativas en storage/app/public
     */
    const PATHS = [
        'Motos'       => 'images/products/motos',
        'Scooters'    => 'images/products/scooters',
        'Repuestos'   => 'images/products/repuestos',
        'Accesorios'  => 'images/products/accesorios',
        'Lubricantes' => 'images/products/lubricantes',
        'Baterias'    => 'images/products/baterias',        
        'Filtros'     => 'images/products/filtros',        
        'Marcas'      => 'images/marcas/',
        'Default'     => 'images/products/default',
    ];

    /**
     * Obtener la ruta base según la categoría
     */
    public static function getBasePath($categoriaSlug)
    {
        return self::PATHS[$categoriaSlug] ?? self::PATHS['default'];
    }

    /**
     * Obtener URL completa de la imagen del producto
     */
    public static function getProductImageUrl($producto)
    {
        // Si no tiene registro de imagen, retornar placeholder desde storage
        if (!$producto || !$producto->imagen_principal) {
            return Storage::disk('public')->url('images/placeholder.png');
        }

        $categoriaSlug = $producto->categoria->slug ?? 'default';
        $fullPath = self::getBasePath($categoriaSlug) . '/' . $producto->imagen_principal;
        
        // Verificar si la imagen existe realmente
        if (Storage::disk('public')->exists($fullPath)) {
            return Storage::disk('public')->url($fullPath);
        }
        
        // Fallback: Si el archivo no existe, retornar imagen "no-image"
        return Storage::disk('public')->url('images/no-image.png');
    }

    /**
     * Obtener thumbnail de la imagen
     */
    public static function getProductThumbnailUrl($producto, $size = 'thumb')
    {
        if (!$producto || !$producto->imagen_principal) {
            return Storage::disk('public')->url('images/placeholder-thumb.png');
        }

        $categoriaSlug = $producto->categoria->slug ?? 'default';
        $pathInfo = pathinfo($producto->imagen_principal);
        
        // Construir nombre del thumbnail: imagen-thumb.png
        $thumbnailName = $pathInfo['filename'] . '-' . $size . '.' . ($pathInfo['extension'] ?? 'png');
        $fullPath = self::getBasePath($categoriaSlug) . '/' . $thumbnailName;
        
        if (Storage::disk('public')->exists($fullPath)) {
            return Storage::disk('public')->url($fullPath);
        }
        
        // Si no existe thumbnail, retornar la imagen principal
        return self::getProductImageUrl($producto);
    }
}