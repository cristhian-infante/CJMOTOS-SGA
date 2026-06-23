
<!DOCTYPE html>
<html>
<head>
    <title>Restablecer Contraseña - CJ MOTOS</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #1a56db; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background: #f9fafb; }
        .button { 
            display: inline-block; 
            padding: 12px 24px; 
            background: #1a56db; 
            color: white !important; 
            text-decoration: none; 
            border-radius: 6px;
            margin: 20px 0;
        }
        .footer { 
            font-size: 12px; 
            text-align: center; 
            color: #6b7280; 
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
        }
        .warning { 
            background: #fef3c7; 
            border-left: 4px solid #f59e0b; 
            padding: 12px; 
            margin: 20px 0;
            font-size: 14px;
        }
        .no-reply {
            background: #f3f4f6;
            padding: 10px;
            text-align: center;
            font-size: 12px;
            color: #6b7280;
            margin-top: 20px;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>CJ MOTOS</h1>
            <p>Sistema de Gestión de Almacenes</p>
        </div>
        
        <div class="content">
            <h2>¡Hola, {{ $user->nombres }} {{ $user->apellidos }}!</h2>
            
            <p>Recibimos una solicitud para restablecer la contraseña de tu cuenta en CJ MOTOS SGA.</p>
            
            <p>Haz clic en el siguiente botón para crear una nueva contraseña:</p>
            
            <div style="text-align: center;">
                <a href="{{ $url }}" class="button">Restablecer Contraseña</a>
            </div>
            
            <div class="warning">
                ⚠️ <strong>Importante:</strong> Este enlace expirará en <strong>60 minutos</strong> por seguridad.
            </div>
            
            <p>Si no solicitaste este cambio, puedes ignorar este mensaje. Tu contraseña actual seguirá funcionando.</p>
            
            <div class="no-reply">
                📧 <strong>Por favor, no respondas a este correo</strong><br>
                Este es un mensaje automático del sistema. Para consultas, contacta con tu administrador.
            </div>
        </div>
        
        <div class="footer">
            <p>CJ MOTOS - Logística y Distribución Automotriz<br>
            Av. Javier Prado Este 1840, San Borja, Lima, Perú<br>
            www.cjmotos.com</p>
        </div>
    </div>
</body>
</html>