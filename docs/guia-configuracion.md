# InspectApp · Guía de configuración (etapa 1)

Toma unos 15 minutos. Hazla desde una computadora con tu cuenta personal de Google. No usa Google Cloud ni tiene costo. Al final me envías **1 dato**: la dirección del servidor.

Los nombres de los botones de Google pueden variar un poco; si alguno no coincide, mándame una captura.

## Hoja de cálculo y servidor

1. En [sheets.new](https://sheets.new) crea una hoja nueva y llámala `InspectApp - Base de datos`. No la compartas con nadie.
2. En la hoja, ve a **Extensiones → Apps Script**.
3. Borra todo lo que aparece en el archivo `Código.gs` y pega el contenido de este archivo:
   https://raw.githubusercontent.com/joelnavarro133-png/inspectores-tumbes/main/servidor/Code.gs
4. Al inicio del código, en `CONFIG`, reemplaza:
   - `PON_AQUI_EL_CORREO_DEL_ADMINISTRADOR` por el correo donde quieres recibir los avisos de usuarios nuevos.
   - `PON_AQUI_TU_CODIGO_SU` por tu código SU completo (SU seguido de 6 dígitos). Quien se registre con ese código queda como administrador habilitado.
   Respeta las comillas simples. Toca el ícono de guardar.
5. Arriba, elige la función **configurar** y toca **Ejecutar**. Google pedirá permisos:
   - Toca **Revisar permisos** y elige tu cuenta.
   - Si sale "Google no verificó esta app", toca **Configuración avanzada → Ir a … (no seguro)**. Es tu propio script.
   - Toca **Permitir**. En la hoja aparecerán las pestañas `Usuarios` y `Sesiones`.
6. Toca **Implementar → Nueva implementación**:
   - En el engranaje, elige **Aplicación web**.
   - Ejecutar como: **Yo**
   - Quién tiene acceso: **Cualquier persona**
   - Toca **Implementar** y vuelve a permitir si te lo pide.
7. Copia la **URL de la aplicación web** (termina en `/exec`). Es el dato que me envías.

## Al terminar

Envíame la URL. Yo la pongo en la app y la dejo lista en:
https://joelnavarro133-png.github.io/inspectores-tumbes/

Después, regístrate tú primero con **Crear usuario** usando el código SU que pusiste en `CONFIG`: tu cuenta quedará habilitada como administrador automáticamente.

## Si cambias algo del servidor más adelante

Cada vez que yo te pase una versión nueva de `Code.gs`, pégala, conserva tus valores de `CONFIG` y ve a **Implementar → Administrar implementaciones → Editar (lápiz) → Versión: Nueva versión → Implementar**. Así la dirección no cambia.

## Actualizar el servidor (cuando la app trae funciones nuevas)

Hazlo cada vez que te avise que hay un Code.gs nuevo. La dirección /exec no cambia.

1. Abre tu hoja de cálculo y entra a **Extensiones > Apps Script**.
2. Copia tus dos valores de `CONFIG` (correo y código SU) en un lugar aparte.
3. Borra todo el código y pega el nuevo `Code.gs`. Vuelve a escribir tus dos valores en `CONFIG`.
4. Guarda con el ícono del disquete.
5. Arriba, elige la función **configurar** y presiona **Ejecutar**. Crea las pestañas nuevas.
6. Ve a **Implementar > Gestionar implementaciones**, toca el lápiz, en **Versión** elige **Nueva versión** y presiona **Implementar**.

## Activar la lectura de capturas de actas (una sola vez)

La app lee las capturas de las actas con Google Drive de tu cuenta. Es gratis y no necesita tarjeta. La copia temporal se borra apenas se lee.

1. En el Apps Script, a la izquierda, junto a **Servicios**, toca el **+**.
2. Busca **Drive API**, déjalo en la versión que aparece (v3) y presiona **Añadir**.
3. Ejecuta otra vez la función **configurar**. Si Google pide permisos nuevos, acéptalos.
4. Actualiza la implementación con **Nueva versión**, como en la sección anterior.
