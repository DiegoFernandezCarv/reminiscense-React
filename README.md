# 🎵 Réminiscense - Plataforma de Streaming Musical y Comunidad

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/React-18.2.0-61DAFB?logo=react)
![Spotify API](https://img.shields.io/badge/Spotify%20API-1.0.0-1DB954?logo=spotify)
![Google Maps](https://img.shields.io/badge/Google%20Maps%20API-Latest-4285F4?logo=google-maps)
![Vite](https://img.shields.io/badge/Vite-5.0.0-646CFF?logo=vite)

**Réminiscense** es una plataforma innovadora que combina el streaming musical (mediante la API de Spotify) con herramientas de comunidad para fomentar la interacción entre artistas y oyentes. Más que un reproductor, es un espacio donde la música se convierte en una experiencia social colaborativa.

---

## 📌 Tabla de Contenidos

- [🔥 Novedades Recientes](#-novedades-recientes)
- [✨ Características principales](#-características-principales)
- [🛠️ Stack Tecnológico](#️-stack-tecnológico)
- [📁 Estructura del Proyecto](#-estructura-del-proyecto)
- [🚀 Instalación y Configuración](#-instalación-y-configuración)
- [⚙️ Variables de Entorno](#️-variables-de-entorno)
- [📖 Uso de la API de Spotify](#-uso-de-la-api-de-spotify)
- [👥 Funcionalidades de Comunidad](#-funcionalidades-de-comunidad)
- [🤝 Contribución](#-contribución)
- [📄 Licencia](#-licencia)
- [👨‍💻 Autores](#-autores)

---

## 🔥 Novedades Recientes

Hemos implementado nuevas módulos sociales y de geolocalización para enriquecer la experiencia del usuario:

### 🗺️ **Mapa Interactivo y Rutas**
Integración completa con **Google Maps Platform**.
- **Geolocalización en tiempo real:** Ubica tu posición actual en el mapa de la ciudad (Pamplona).
- **Cálculo de Rutas:** Obtén distancias y tiempos estimados de viaje hacia puntos de interés (Campus universitario, parques) usando la *Distance Matrix API*.
- **Modos de Viaje:** Filtra rutas por conducción 🚗, caminata 🚶, bicicleta 🚲 o transporte público 🚌.
- **Lugares Guardados:** Acceso rápido a ubicaciones predefinidas de la comunidad.

### 💬 **Foro de Discusión Dinámico**
Un espacio renovado para el debate musical.
- **Creación de Temas:** Modal intuitivo para iniciar nuevas discusiones por categorías.
- **Vista de Detalle (Chat-style):** Interfaz de lectura fluida para los hilos de conversación.
- **Interacción en Tiempo Real:** Respuestas instantáneas y validación de usuarios autenticados.
- **Categorización:** Organización por etiquetas (Música, Eventos, General) recuperadas dinámicamente desde el backend.

---

## ✨ Características principales

### 🎧 **Streaming Musical Integrado**
- Conexión completa con la API de Spotify
- Búsqueda avanzada de artistas, álbumes y canciones
- Creación y gestión de playlists personalizadas
- Reproductor integrado con controles estándar
- Recomendaciones basadas en gustos y actividad comunitaria

### 👥 **Comunidad Interactiva**
- **Sistema de Foros:** Categorías dinámicas, creación de posts y respuestas anidadas.
- **Geolocalización Social:** Encuentra eventos y puntos de reunión musical en el mapa interactivo.
- **Perfiles de usuario personalizados:** Historial y contribuciones.
- **Navegación por Filtros:** Sistema de pestañas rápidas (Todo, Música, Foro, Mapa) para una UX fluida.

### 🎨 **Experiencia de Usuario**
- Interfaz moderna y responsive (mobile-first)
- Diseño intuitivo con modo claro/oscuro
- Uso de **Lucide React** para iconografía moderna
- Notificaciones y estados de carga animados

---

## 🛠️ Stack Tecnológico

### Frontend
- **React 18** & **Vite**
- **React Router v6** para navegación SPA
- **Zustand** (Store de autenticación) / Context API
- **Tailwind CSS** para estilos
- **Fetch API** nativa para consumo de servicios

### Backend
- **Django REST Framework** (API de Foros y Usuarios)
- **PostgreSQL** para base de datos
- **JWT** (JSON Web Tokens) para seguridad y sesiones

### APIs y Servicios Externos
- **Spotify Web API** (Streaming y Metadata)
- **Google Maps JavaScript API** (Mapas y Marcadores avanzados)
- **Google Distance Matrix API** (Cálculo de rutas)

---

## 📁 Estructura del Proyecto

```
reminiscense-react/
├── public/
├── src/
│   ├── api/
│   ├── assets/
│   ├── components/
│   ├── hooks/
│   ├── pages/
│   ├── routes/
│   ├── store/
│   ├── utils/
│   ├── App.css
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env
├── .gitignore
├── README.md
├── eslint.config.js
├── index.html
├── package-lock.json
├── package.json
├── postcss.config.js
├── tailwind.config.js
└── vite.config.js
```

---

## 🚀 Instalación y Configuración

### Prerrequisitos
- Node.js 18+ y npm/yarn/pnpm
- Cuenta de desarrollador en [Spotify Dashboard](https://developer.spotify.com/dashboard)
- API Key de [Google Cloud Platform](https://console.cloud.google.com/) con Maps JS y Distance Matrix habilitados.

### Pasos de instalación

1. **Clonar el repositorio**
   ```bash
   git clone https://github.com/DiegoFernandezCarv/reminiscense-React.git
   cd reminiscense-React
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Configurar variables de entorno**
   Crea un archivo `.env` en la raíz basado en el ejemplo:
   ```env
   VITE_SPOTIFY_CLIENT_ID=tu_cliente_id_spotify
   VITE_SPOTIFY_REDIRECT_URI=http://localhost:5173/callback
   VITE_GOOGLE_MAPS_API_KEY=tu_api_key_google_maps
   VITE_API_URL=http://127.0.0.1:8000/api
   ```

4. **Iniciar servidor de desarrollo**
   ```bash
   npm run dev
   ```

---

## ⚙️ Variables de Entorno

Las siguientes variables deben configurarse en el archivo `.env`:

| Variable | Descripción | Ejemplo |
|----------|-------------|---------|
| `VITE_SPOTIFY_CLIENT_ID` | ID de cliente de la aplicación Spotify | `abc123def456ghi789jkl012` |
| `VITE_SPOTIFY_REDIRECT_URI` | URI de redirección para autenticación Spotify | `http://localhost:5173/callback` |
| `VITE_GOOGLE_MAPS_API_KEY` | Clave API para Google Maps Platform | `AIzaSyABC123Def456Ghi789Jkl012` |
| `VITE_API_URL` | URL base del backend Django | `http://127.0.0.1:8000/api` |

---

## 📖 Uso de la API de Spotify

Para utilizar las funcionalidades de streaming musical:

1. Regístrate en el [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Crea una nueva aplicación
3. Añade `http://localhost:5173/callback` a las URIs de redirección
4. Copia el Client ID y pégalo en `VITE_SPOTIFY_CLIENT_ID`
5. La autenticación se maneja automáticamente mediante el flujo OAuth2

---

## 👥 Funcionalidades de Comunidad (Detalle)

### 💬 Foros

El módulo ForumPage se conecta a una API Django para renderizar categorías y temas.

- **Seguridad:** Solo los usuarios con token válido (JWT) pueden crear temas (POST `/api/forum/topics/`) o responder (POST `/api/forum/posts/`).
- **Navegación:** Al hacer clic en un tema, se navega a TopicDetail, donde se carga el hilo completo de la conversación.

### 🗺️ Mapa y Encuentros

El módulo MapPage utiliza la última versión de la librería de marcadores de Google (AdvancedMarkerElement).

- **Límites:** El mapa está restringido visualmente a los límites de la ciudad configurada (ej. Pamplona).
- **Rutas:** Al seleccionar un destino o hacer clic en el mapa, si el usuario ha compartido su ubicación, se calcula la mejor ruta automáticamente.

---

## 🤝 Contribución

¡Las contribuciones son bienvenidas! Sigue estos pasos:

1. Fork el repositorio
2. Crea una rama (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

---

## 📄 Licencia

Este proyecto está bajo la Licencia MIT.

---

## 👨‍💻 Autores

### Equipo de Desarrollo
- **Carlos Julio Vergel Wilches** - carlosjuliovergelwilches@gmail.com
- **Duvan Arley Ramirez Duran** - duvanramirezja10@gmail.com
- **Diego Alejandro Fernandez Carvajal** - fernandezdiego1003.faria@gmail.com

### Institución
- **Universidad de Pamplona - Colombia**
- Facultad de Ingenierías y Arquitectura
- Programa de Ingeniería de Sistemas

> *"La música crea comunidad, la tecnología la amplifica" - Equipo Réminiscense*