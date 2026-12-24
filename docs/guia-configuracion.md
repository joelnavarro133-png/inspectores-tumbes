# InspectApp · Guía de configuración (etapa 1)

Son 2 partes y toman unos 30 minutos. Hazlas desde una computadora con tu cuenta personal de Google. Al final me envías **2 datos**: el ID de cliente de Google y la dirección del servidor.

Los nombres de los botones de Google pueden variar un poco; si alguno no coincide, mándame una captura.

## Parte A · ID de cliente para "Continuar con Google" (15 minutos)

1. Entra a [console.cloud.google.com](https://console.cloud.google.com) con tu cuenta de Google y acepta las condiciones si te las pide.
2. Arriba, en el selector de proyectos, toca **Nuevo proyecto**. Nombre: `InspectApp`. Toca **Crear** y luego selecciónalo.
3. En el menú, entra a **APIs y servicios → Pantalla de consentimiento de OAuth** (o **Google Auth Platform**). Toca **Comenzar**:
   - Nombre de la app: `InspectApp`
   - Correo de asistencia: tu correo
   - Público: **Externo**
   - Información de contacto: tu correo
   - Acepta la política y toca **Crear**.
4. En **Público**, toca **Publicar app** y confirma. Así cualquier inspector con cuenta de Google puede entrar. Como la app solo pide nombre y correo, Google no exige verificación.
5. En **Clientes**, toca **Crear cliente**:
   - Tipo de aplicación: **Aplicación web**
   - Nombre: `InspectApp web`
   - **Orígenes autorizados de JavaScript** → Agregar URI: `https://joelnavarro133-png.github.io`
   - Deja vacío "URI de redireccionamiento autorizados". Toca **Crear**.
6. Copia el **ID de cliente** (termina en `.apps.googleusercontent.com`). Es el **dato 1**.

## Parte B · Hoja de cálculo y servidor (15 minutos)

1. En [sheets.new](https://sheets.new) crea una hoja nueva y llámala `InspectApp - Base de datos`. No la compartas con nadie.
2. En la hoja, ve a **Extensiones → Apps Script**.
3. Borra todo lo que aparece en el archivo `Código.gs` y pega el contenido de este archivo:
   https://raw.githubusercontent.com/joelnavarro133-png/inspectores-tumbes/main/servidor/Code.gs
4. Al inicio del código, en `CONFIG`, reemplaza:
   - `PON_AQUI_EL_CORREO_DEL_ADMINISTRADOR` por el correo donde quieres recibir los avisos de usuarios nuevos.
   - `PON_AQUI_EL_ID_DE_CLIENTE_DE_GOOGLE` por el **dato 1**.
   Respeta las comillas simples. Toca el ícono de guardar.
5. Arriba, elige la función **configurar** y toca **Ejecutar**. Google pedirá permisos:
   - Toca **Revisar permisos** y elige tu cuenta.
   - Si sale "Google no verificó esta app", toca **Configuración avanzada → Ir a InspectApp (no seguro)**. Es tu propio script.
   - Toca **Permitir**. En la hoja aparecerán las pestañas `Usuarios` y `Sesiones`.
6. Toca **Implementar → Nueva implementación**:
   - En el engranaje, elige **Aplicación web**.
   - Ejecutar como: **Yo**
   - Quién tiene acceso: **Cualquier persona**
   - Toca **Implementar** y vuelve a permitir si te lo pide.
7. Copia la **URL de la aplicación web** (termina en `/exec`). Es el **dato 2**.

## Al terminar

Envíame el **dato 1** y el **dato 2**. Yo los pongo en la app y la dejo lista en:
https://joelnavarro133-png.github.io/inspectores-tumbes/

Después, entra tú primero con **Continuar con Google** usando el mismo correo que pusiste como administrador: tu cuenta quedará habilitada como administrador automáticamente.

## Si cambias algo del servidor más adelante

Cada vez que yo te pase una versión nueva de `Code.gs`, pégala y ve a **Implementar → Administrar implementaciones → Editar (lápiz) → Versión: Nueva versión → Implementar**. Así la dirección (dato 2) no cambia.
