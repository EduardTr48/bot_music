# 🎶 Documentación Técnica - Discord Music Bot (2025/2026)

Este bot utiliza **DisTube v5** y **Discord.js v14**. Debido a los constantes cambios de cifrado de voz en Discord y los bloqueos anti-bots de YouTube, este proyecto requiere una configuración técnica específica para funcionar correctamente.

---

## 📦 Dependencias Core

Estas son las librerías críticas y el por qué son necesarias:

### 1. Conexión de Voz & Discord
- `discord.js` (^14.16.3): La librería principal para interactuar con la API de Discord.
- `@discordjs/voice` (^0.19.0): **Crítico**. Versiones anteriores (0.18.x) daban el error `VOICE_CONNECT_FAILED` porque no soportaban el nuevo protocolo de encriptación de voz de Extremo a Extremo (DAVE) que Discord activó a finales de 2024.
- `@snazzah/davey` (^0.1.10): Librería de bajo nivel requerida obligatoriamente por `@discordjs/voice 0.19.0` para poder aplicar la encriptación DAVE (AES-256-GCM). Sin esta librería, el bot crashea silenciosamente al unirse a un canal.
- `libsodium-wrappers` (^0.7.15): Proveedor de encriptación principal.
- `@discordjs/opus` (^0.10.0) / `opusscript`: Utilizados para la decodificación de audio de alta fidelidad.

### 2. Motor de Música (DisTube)
- `distube` (^5.0.0): El núcleo que maneja las colas de música y el streaming al canal de voz.
- `@distube/youtube` (^1.0.4): Usado **exclusivamente para búsquedas** y validar enlaces de YouTube, porque es extremadamente rápido interactuando con la API pública de YT. *(Nota: No se usa para descargar el audio porque su sub-dependencia `ytdl-core` ha sido bloqueada casi por completo por YouTube, dando el error "Failed to find any playable formats").*
- `@distube/yt-dlp` (^2.0.1): Usado **exclusivamente para extraer el audio**. Es un wrapper de la herramienta `yt-dlp.exe` (que se actualiza constantemente para evadir los bloqueos de YouTube).

---

## 🛠️ Modificaciones Técnicas (Parches)

Para que el bot pudiera buscar y reproducir música, se tuvieron que implementar estas tres técnicas de "Magia Negra":

### Técnica 1: Inicialización Asíncrona de Libsodium (`index.js`)
En sistemas operativos Windows, cargar `@discordjs/voice` antes de que `libsodium` esté listo en memoria causa un fallo de encriptación invisible, resultando en `VOICE_CONNECT_FAILED`.
**Solución:** Se envolvió todo el arranque del bot en un bloque `async function main() { ... }` y se forzó `await sodium.ready;` *antes* de cargar el cliente de Discord.

### Técnica 2: Híbrido de Búsqueda y Extracción (`index.js`)
Dado que `@distube/youtube` (ytdl-core) está bloqueado por YouTube pero es el mejor buscando, y `@distube/yt-dlp` evade bloqueos pero es malo buscando texto plano:
**Solución:** Se instancian ambos plugins. Al `YouTubePlugin` se le inyecta una función que sobrescribe su método de descarga, diciéndole: *"Si encuentras la canción, pásale el Link inmediatamente al plugin de `yt-dlp` para que él extraiga el audio"*.
Además, se limpian los parámetros de playlist (`&list=`, `&index=`) de la URL antes de pasarla a yt-dlp. Esto es necesario porque cuando las canciones provienen de una playlist de YouTube, la librería `ytpl` devuelve URLs con estos parámetros (ej: `watch?v=xxx&list=PLyyy&index=1`). Si yt-dlp recibe una URL con `&list=`, intenta procesar toda la playlist en vez de solo el video, causando que la reproducción se bloquee.
```javascript
ytPlugin.getStreamURL = async (song) => {
  if (!song.url) throw new Error("No URL found to extract stream");
  return ytdlpPlugin.getStreamURL({ url: cleanPlaylistParams(song.url) });
};
```

### Técnica 3: Parche Permanente para `yt-dlp` (`patch-package`)
Cuando `yt-dlp` usa el argumento `--js-runtimes node` (obligatorio desde 2024 para extraer audios de YouTube), genera un archivo JSON masivo (más de 600 KB) con la metadata. 
El plugin `@distube/yt-dlp` usaba una función llamada `spawn` que partía este JSON gigante en retazos pequeños (chunks), corrompiendo la lectura y generando `SyntaxError: Unexpected end of JSON input` (mostrado como `NO_RESULT`).
**Solución Aplicada:**
- Se usó `patch-package` para modificar `node_modules/@distube/yt-dlp/dist/index.js`.
- Se reemplazó `spawn` por `execFile`.
- Se le asignó a Node.js un buffer gigante (`maxBuffer: 10 MB`) para que espere y agrupe los 600KB enteros en la RAM antes de intentar leerlos.
- Se añadió `noPlaylist: true` al método `getStreamURL` del plugin para forzar que yt-dlp extraiga solo el video individual cuando recibe una URL que contiene parámetros de playlist.
- Se añadió un script `postinstall` en `package.json` para que este parche del core interno se aplique automáticamente cada vez que alguien ejecute `npm install` en este proyecto, asegurando que el bug nunca vuelva.
