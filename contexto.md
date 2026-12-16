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
