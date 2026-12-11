/* ============================================================
   RapidCtrl POS - service worker de la copia iOS
   Generado por herramientas/empaque/generar-ios-pwa.js
   Cache: rapidctrl-ios-ca5b128e7ce6
   Cache del motor: rapidctrl-vosk-798f81ef
   ============================================================ */
"use strict";

const CACHE = "rapidctrl-ios-ca5b128e7ce6";
const CACHE_MODELO = "rapidctrl-vosk-798f81ef";
const ARCHIVOS = ["./","./index.html","./manifest.json","./icono.png"];

async function guardar(cache, lista) {
  let appGuardada = false;
  await Promise.all(lista.map(async function (url) {
    /* Si algún archivo no está (por ejemplo el icono), no rompe la
       instalación: lo importante es index.html. */
    try {
      await cache.add(new Request(url, { cache: "reload" }));
      if (url === "./index.html" || url === "./") appGuardada = true;
    } catch (e) {}
  }));
  return appGuardada;
}

self.addEventListener("install", function (evento) {
  evento.waitUntil((async function () {
    const cache = await caches.open(CACHE);
    /* Solo la app (unos cientos de KB): queda disponible sin red aunque
       el modelo de voz (38 MB) no se haya copiado todavía. El modelo lo
       guarda la propia app en segundo plano o el fetch de más abajo. */
    const appGuardada = await guardar(cache, ARCHIVOS);
    /* Nunca se activa una copia sin index.html: si la descarga falló (red
       cortada, cuota llena, servidor a medias) la instalación se rechaza y
       Safari sigue con la copia anterior, que sí abre sin red. */
    if (!appGuardada) throw new Error("No se pudo guardar index.html");
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", function (evento) {
  evento.waitUntil((async function () {
    const claves = await caches.keys();
    let tieneApp = false;
    if (claves.indexOf(CACHE) !== -1) {
      const cache = await caches.open(CACHE);
      tieneApp = !!(await cache.match("./index.html")) ||
                 !!(await cache.match("./"));
    }
    await Promise.all(claves.map(function (clave) {
      /* La caché del motor se conserva entre actualizaciones de la app:
         por eso su nombre no lleva el hash del HTML. */
      if (clave === CACHE || clave === CACHE_MODELO) return null;
      /* Tampoco se borra nada si esta copia no tiene la app: mejor dos
         cachés viejas que quedarse sin ninguna. */
      if (!tieneApp) return null;
      return caches.delete(clave);
    }));
    /* Activa y toma el control ya: nada de esperar 38 MB aquí. */
    await self.clients.claim();
  })());
});

/* La navegación SIEMPRE sale de la copia guardada, como en las primeras
   versiones. Antes se pedía primero a la red y, en modo pantalla de inicio,
   iOS podía encadenar aperturas mientras esperaba esa respuesta: era el
   temblor. La copia nueva no se busca al abrir; el worker nuevo se instala y
   activa en segundo plano (skipWaiting + claim) y su versión entra en la
   siguiente apertura, sin recargar la que está en pantalla. */

self.addEventListener("fetch", function (evento) {
  const peticion = evento.request;
  if (peticion.method !== "GET") return;

  let url;
  try { url = new URL(peticion.url); } catch (e) { return; }
  /* Las llamadas al libro, al núcleo o a las tasas van a otro origen:
     se dejan pasar tal cual. */
  if (url.origin !== self.location.origin) return;

  if (peticion.mode === "navigate") {
    /* Solo la raíz de la app sale de la copia guardada. Otras páginas
       del mismo origen (diagnostico.html) van a la red: no forman parte
       de la app offline y no deben recibir el index por error. La raíz
       se calcula con el scope: en GitHub Pages la app vive en
       /nombre-del-repositorio/, no en "/". */
    const ruta = url.pathname.toLowerCase();
    const base = new URL(self.registration.scope).pathname.toLowerCase();
    const esRaiz = ruta === base || ruta === base + "index.html";
    if (!esRaiz) return;
    evento.respondWith((async function () {
      const cache = await caches.open(CACHE);
      const guardado = (await cache.match("./index.html")) ||
                       (await cache.match("./"));
      if (guardado) return guardado;
      /* Solo la primera apertura de un origen nuevo pide la página a la
         red; luego la copia ya está guardada. */
      try {
        return await fetch(peticion);
      } catch (e) {
        return new Response("Sin conexión y sin copia guardada.",
          { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
      }
    })());
    return;
  }

  evento.respondWith((async function () {
    const cache = await caches.open(CACHE);
    let guardado = await cache.match(peticion, { ignoreSearch: true });
    /* El motor de voz vive en su propia caché, que sobrevive a las
       actualizaciones de la app. Así un build nuevo no obliga a bajar
       otra vez 38 MB. */
    if (!guardado) {
      const cacheMotor = await caches.open(CACHE_MODELO);
      guardado = await cacheMotor.match(peticion, { ignoreSearch: true });
    }
    if (guardado) return guardado;
    try {
      const respuesta = await fetch(peticion);
      /* El runtime y el modelo de voz se guardan en su caché aparte: si
         la primera preparación no terminó, el primer dictado con red los
         deja listos para el próximo arranque sin conexión. */
      /* También en subruta (GitHub Pages): la ruta es /repo/vosk/... */
      if (respuesta && respuesta.ok && url.pathname.indexOf("/vosk/") !== -1) {
        const cacheMotor = await caches.open(CACHE_MODELO);
        const copia = respuesta.clone();
        cacheMotor.put(peticion, copia).catch(function () {});
      }
      return respuesta;
    } catch (e) {
      return new Response("", { status: 504 });
    }
  })());
});
