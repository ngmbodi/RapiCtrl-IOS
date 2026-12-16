# Contexto - RapiCtrl iOS (PWA Safari / GitHub Pages)

## Qué es este repo
- Repo de despliegue GitHub Pages de la variante iOS (PWA para Safari).
- Remoto: `https://github.com/ngmbodi/RapiCtrl-IOS.git` (rama `main`).
- URL: `https://ngmbodi.github.io/RapiCtrl-IOS/`
- La app instalada en iPhone sale de ESTE repo, no de `ngmbodi/rapidctrl`.

## Fuente de generación (no editar a mano salvo emergencia)
- Fuente: `variante sin nucleo` en `D:\rapidctrl`.
- Pipeline: `herramientas/empaque/generar-unico.js` -> `generar-legacy.js` -> `generar-ios.js` -> `generar-ios-pwa.js`.
- Salida regenerada: `D:\rapidctrl\herramientas\empaque\dist-html\ios-pwa\` (+ `RapidCtrl-iOS.html`).

## Procedimiento de actualización (directo, sin vosk)
1. Aplicar/corregir el cambio en `D:\rapidctrl\variante sin nucleo\` (fuente).
2. Regenerar la PWA iOS con los scripts de empaque.
3. Copiar desde `D:\rapidctrl\herramientas\empaque\dist-html\ios-pwa\` a este repo (`C:\Users\Dany\Documents\RapiCtrl-IOS\`) SOLO estos archivos:
   - `index.html`, `sw.js`, `manifest.json`, `diagnostico.html`, `icono.png`, `LEEME.txt`, `LEEME-GITHUB.txt`, `.nojekyll`
   - **NO tocar `vosk/`** (modelo ~40 MB; no es necesario para actualizar la app y ya está aquí).
4. Commit y push:
   - `git add -- index.html sw.js manifest.json diagnostico.html icono.png LEEME.txt LEEME-GITHUB.txt .nojekyll`
   - `git commit -m "Actualizar iOS PWA (<resumen corto>)"`
   - `git push origin main`
5. Esperar deploy de GitHub Pages (1-2 min).

## Cómo refresca en el iPhone (SW cache-first)
- El `sw.js` cambia el nombre de caché en cada build (`rapidctrl-ios-<hash>`), lo que fuerza la actualización cuando el nuevo SW se instala.
- En el iPhone: abrir la app, esperar unos segundos, cerrarla por completo y abrirla otra vez (la 2ª apertura carga la versión nueva). Si aparece "Versión nueva lista", tocar **Actualizar**. Si no, abrir la URL en Safari y recargar.
- **No borrar la app ni los datos de Safari** (se pierden datos locales). Antes, si hay duda, exportar respaldo desde Configuración.

## Notas
- Pushear en `ngmbodi/rapidctrl` NO actualiza esta app iOS.
- En `rapidctrl`, `herramientas/empaque/dist-html` está ignorado por gitignore y `ios/vosk` también; si se versiona algo de dist-html ahí, usar `git add -f` y nunca incluir `vosk/`.
- Ajuste audit (actual): solicitud se divide en 2 celdas A..F = `A anotador, B fecha, C 1ª mitad audit, D anotador, E tipo, F 2ª mitad audit`; corte solo entre elementos completos; no tocar `Resumen.gs`.

## Nota técnica: modales con teclado en iOS Safari (contador de billetes)
Problema real visto en iPhone/Safari (PWA): en el modal del contador de billetes el teclado quedaba oculto abajo y el contenido no se desplazaba verticalmente. El enfoque tipo Android (teclado fijo/sticky o montar el `RapidNumpad` global flotante dentro del modal) no fue fiable en iOS Safari.

Qué funcionó (patrón a reutilizar en modales similares en iOS):

1. **Layout con altura real de viewport iOS (no depender de `100vh`)**
   - Overlay: `position:fixed; inset:0` + padding con safe-area (`env(safe-area-inset-*)`), `overflow:hidden`.
   - Modal en columna flex: `display:flex; flex-direction:column; overflow:hidden`.
   - Altura explícita al abrir (JS): calcular con `window.visualViewport.height` (fallback `window.innerHeight`) y asignar `modal.style.height/maxHeight = (vh - margen) + 'px'`. Recalcular en `visualViewport` `resize/scroll` y en `window.resize`.

2. **Solo el cuerpo hace scroll vertical; teclado/acciones fijos abajo**
   - Estructura: `header` (fijo, `flex:0 0 auto`) + `.cb-body` (scroll, `flex:1 1 0; min-height:0; overflow-y:auto; overflow-x:hidden; -webkit-overflow-scrolling:touch; overscroll-behavior:contain; touch-action:pan-y`) + acciones (`flex:0 0 auto`) + teclado (`flex:0 0 auto`).
   - El scroll va en `.cb-body`, no en el overlay ni en todo el modal.

3. **Teclado numérico propio dentro del modal (fiable en iOS)**
   - No montar el `RapidNumpad` global (en iOS Safari su `position:fixed/sticky` se comporta mal dentro de modales y puede quedar oculto/conflictivo). Al abrir: `RapidNumpad.desmontar()` si existía y montar un keypad propio como último hijo del modal.
   - Keypad como bloque normal del flex: `position:relative; display:grid; flex:0 0 auto; width:100%` (visible siempre abajo). Botones con `touchstart` + `preventDefault/stopPropagation` y `touch-action:manipulation`.
   - Guardar referencia al último input enfocado (`focusin` en el modal) y escribir sobre ese input (no depender de `:focus` en el momento del toque). Tras escribir, disparar `input/change` y devolver foco con `focus({preventScroll:true})`.

4. **Evitar menú copiar/pegar/selección de iOS al tocar campos numéricos**
   - Inputs numéricos del modal: `type="text" inputmode="none"` (evita teclado del sistema) + `readonly` NO fue necesario; se usó `data-npad="off"` para que el numpad global no los capture.
   - Bloquear UI de selección: CSS `-webkit-user-select:none; user-select:none; -webkit-touch-callout:none; caret-color:transparent` y JS bloqueando `contextmenu/copy/cut/paste/selectstart` sobre `.cb-inp`.
   - No llamar `select()` al enfocar (eso dispara la barra de selección/copiado en iOS). Al enfocar, si el valor es 0/0.00 limpiar a vacío y ajustar scroll manual del `.cb-body` (sumar delta a `scrollTop`) en vez de `scrollIntoView` problemático.

5. **Despliegue PWA**
   - Al cambiar `index.html` subir también la versión de caché en `sw.js` (y la referencia/build en `index.html`/LEEME) para forzar actualización. En iPhone: abrir, cerrar por completo y abrir de nuevo (2ª apertura). No borrar datos de Safari.

Archivos del caso (commit `3b8f6b2`): `index.html`, `sw.js`, `LEEME.txt`. Fuente canónica a mantener en sync para regenerar: `D:\rapidctrl\variante sin nucleo\js\reportes.js` (ContadorBilletes).

