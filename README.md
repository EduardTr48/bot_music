# 🎵 Discord Music Bot — Estilo Groovy

Bot de música para Discord que reproduce audio de YouTube (y +900 sitios) directamente en canales de voz, usando slash commands modernos.

## 📋 Requisitos previos

Antes de iniciar, asegúrate de tener instalado:

1. **Node.js ≥ 18** → [nodejs.org](https://nodejs.org)
2. **FFmpeg** → [ffmpeg.org/download.html](https://ffmpeg.org/download.html)
   - Descarga y extrae FFmpeg
   - Agrega la carpeta `bin/` al **PATH** de Windows:
     `Sistema → Variables de entorno → Path → Nuevo`
   - Verifica abriendo PowerShell: `ffmpeg -version`
3. **Bot de Discord** creado en el [Developer Portal](https://discord.com/developers/applications):
   - Crea una aplicación → pestaña **Bot** → copia el **Token**
   - Pestaña **General Information** → copia el **Application ID**
   - En **OAuth2 → URL Generator**: marca `bot` + `applications.commands`
   - Permisos del bot: `Connect`, `Speak`, `Send Messages`, `Embed Links`

## 🚀 Instalación y configuración

### 1. Instalar dependencias
```powershell
cd "d:\Documentos\bot_discord_music"
npm install
```

### 2. Configurar variables de entorno
Copia el archivo de ejemplo y rellena tus datos:
```powershell
copy .env.example .env
```
Edita `.env`:
```env
DISCORD_TOKEN=tu_token_del_bot
CLIENT_ID=tu_application_id
GUILD_ID=id_de_tu_servidor_de_prueba
```
> Para obtener el **Guild ID**: activa el **Modo Desarrollador** en Discord (Ajustes → Avanzado), luego haz click derecho en tu servidor → **Copiar ID del servidor**.

### 3. Registrar los slash commands
```powershell
npm run deploy
```
Los comandos aparecerán en tu servidor en segundos.

### 4. Iniciar el bot
```powershell
npm start
```

Para desarrollo con auto-reinicio:
```powershell
npm run dev
```

---

## 🎮 Comandos disponibles

### 🎵 Música
| Comando | Descripción |
|---------|-------------|
| `/play <búsqueda\|url>` | Reproduce una canción por nombre o URL de YouTube |
| `/pause` | Pausa la reproducción |
| `/resume` | Reanuda la reproducción |
| `/skip` | Salta a la siguiente canción |
| `/stop` | Detiene la música y limpia la cola |
| `/queue [página]` | Muestra la cola de canciones (paginada) |
| `/nowplaying` | Muestra la canción actual con barra de progreso |
| `/volume <1-100>` | Ajusta el volumen |
| `/loop <off\|song\|queue>` | Activa/desactiva el modo de repetición |
| `/shuffle` | Mezcla la cola aleatoriamente |
| `/seek <tiempo>` | Salta a un momento (ej: `1:30`) |
| `/remove <posición>` | Elimina una canción de la cola |
| `/leave` | Desconecta el bot del canal de voz y limpia la cola |

### ⚙️ General
| Comando | Descripción |
|---------|-------------|
| `/ping` | Muestra la latencia del bot |

---

## 📁 Estructura del proyecto

```
bot_discord_music/
├── src/
│   ├── index.js                  # Entrada principal
│   ├── deploy-commands.js        # Script de registro de comandos
│   ├── handlers/
│   │   ├── commands.js           # Cargador de comandos
│   │   └── events.js             # Cargador de eventos
│   ├── utils/
│   │   └── helpers.js            # Funciones utilitarias compartidas
│   ├── events/
│   │   ├── ready.js
│   │   ├── interactionCreate.js
│   │   └── distube/
│   │       ├── playSong.js
│   │       ├── addSong.js
│   │       ├── addList.js
│   │       ├── finish.js
│   │       └── error.js
│   └── commands/
│       ├── general/
│       │   └── ping.js
│       └── music/
│           ├── play.js
│           ├── skip.js
│           ├── stop.js
│           ├── pause.js
│           ├── resume.js
│           ├── queue.js
│           ├── nowplaying.js
│           ├── volume.js
│           ├── loop.js
│           ├── shuffle.js
│           ├── seek.js
│           ├── remove.js
│           └── leave.js
├── tests/
│   ├── helpers.test.js           # Tests de funciones utilitarias
│   └── commands.test.js          # Tests de comandos (estructura y lógica)
├── .env                          # (no subir a Git)
├── .env.example
├── .gitignore
└── package.json
```

## 🧪 Tests

El proyecto incluye una suite de tests unitarios con **Jest**.

```powershell
npm test
```

Los tests cubren:
- Funciones utilitarias (`parseTime`, `formatTime`, `buildProgressBar`)
- Estructura de todos los módulos de comandos
- Lógica de validación (canal de voz, cola vacía, estado de pausa, etc.)

---

## 🔧 Solución de problemas

| Problema | Solución |
|----------|----------|
| `ffmpeg not found` | Instala FFmpeg y agrégalo al PATH |
| Error de voz / opus | Ejecuta `npm install @discordjs/opus` |
| Bot no aparece en el servidor | Vuelve a ejecutar `npm run deploy` |
| Error 403 de YouTube | Actualiza yt-dlp: `npm update @distube/yt-dlp` |
