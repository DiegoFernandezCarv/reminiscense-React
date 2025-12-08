
# 🎵 Réminiscense - Plataforma de Streaming Musical y Comunidad

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/React-18.2.0-61DAFB?logo=react)
![Spotify API](https://img.shields.io/badge/Spotify%20API-1.0.0-1DB954?logo=spotify)
![Vite](https://img.shields.io/badge/Vite-5.0.0-646CFF?logo=vite)

**Réminiscense** es una plataforma innovadora que combina el streaming musical (mediante la API de Spotify) con herramientas de comunidad para fomentar la interacción entre artistas y oyentes. Más que un reproductor, es un espacio donde la música se convierte en una experiencia social colaborativa.

---

## 📌 Tabla de Contenidos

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
- [📚 Referencias Académicas](#-referencias-académicas)

---

## ✨ Características principales

### 🎧 **Streaming Musical Integrado**
- Conexión completa con la API de Spotify
- Búsqueda avanzada de artistas, álbumes y canciones
- Creación y gestión de playlists personalizadas
- Reproductor integrado con controles estándar
- Recomendaciones basadas en gustos y actividad comunitaria

### 👥 **Comunidad Interactiva**
- Perfiles de usuario personalizados
- Foros de discusión por género, artista o canción
- Sistema de comentarios y valoraciones
- Eventos musicales virtuales y presenciales
- Conexión directa entre artistas emergentes y su audiencia

### 🎨 **Experiencia de Usuario**
- Interfaz moderna y responsive (mobile-first)
- Diseño intuitivo con modo claro/oscuro
- Navegación fluida y optimizada
- Notificaciones en tiempo real

---

## 🛠️ Stack Tecnológico

### Frontend
- **React 18**
- **Vite** como bundler y dev server
- **React Router v6** para navegación
- **Redux Toolkit** / **Context API** para estado global
- **Tailwind CSS** para estilos
- **Axios** para peticiones HTTP
- **React Query** para gestión de datos

### Backend (si aplica)
- **Node.js** con Express
- **PostgreSQL** para base de datos
- **JWT** para autenticación

### APIs y Servicios Externos
- **Spotify Web API** (streaming musical)

### Herramientas de Desarrollo
- **ESLint** y **Prettier** para calidad de código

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
│   ├── indexcss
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

### Pasos de instalación

1. **Clonar el repositorio**
   ```bash
   git clone https://github.com/DiegoFernandezCarv/reminiscense-React.git
   cd reminiscense-React
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   # o
   yarn install
   # o
   pnpm install
   ```

3. **Configurar variables de entorno**
   ```bash
   cp .env.example .env.local
   ```
   Editar `.env.local` con tus credenciales.

4. **Iniciar servidor de desarrollo**
   ```bash
   npm run dev
   # o
   yarn dev
   # o
   pnpm dev
   ```

5. **Abrir en el navegador**
   ```
   http://localhost:5173
   ```

---

## 📖 Uso de la API de Spotify

### Autenticación
Réminiscense utiliza el **Authorization Code Flow** de Spotify:

1. El usuario inicia sesión con su cuenta de Spotify
2. Se obtiene un token de acceso con scopes específicos:
   - `user-read-private` (información del perfil)
   - `user-read-email` (email del usuario)
   - `user-library-read` (biblioteca del usuario)
   - `playlist-read-private` (playlists privadas)
   - `user-modify-playback-state` (control de reproducción)

---

## 👥 Funcionalidades de Comunidad

### Foros de Discusión
- **Categorías:** Géneros musicales, artistas, álbumes
- **Hilos:** Discusión específica por tema
- **Votación:** Sistema de upvote/downvote
- **Moderación:** Herramientas para administradores

### Eventos Musicales
- **Virtuales:** Listening parties, Q&A con artistas
- **Presenciales:** Conciertos, meetups (geolocalización)
- **Calendario:** Integración con Google Calendar
- **Recordatorios:** Notificaciones push/email

### Perfiles de Usuario
- **Artistas:** Portfolio, biografía, discografía
- **Oyentes:** Historial, playlists, contribuciones
- **Verificación:** Sistema de verificación para artistas

---

## 🤝 Contribución

¡Las contribuciones son bienvenidas! Sigue estos pasos:

1. **Fork** el repositorio
2. Crea una **rama** para tu feature (`git checkout -b feature/AmazingFeature`)
3. **Commit** tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. **Push** a la rama (`git push origin feature/AmazingFeature`)
5. Abre un **Pull Request**

### Guía de estilo de código
- Usamos **ESLint** y **Prettier** configurados
- Sigue la convención de commits [Conventional Commits](https://www.conventionalcommits.org/)
- Escribe tests para nuevas funcionalidades
- Documenta cambios importantes en la API

---

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para más detalles.

```
MIT License

Copyright (c) 2025 Réminiscense Team

Se concede permiso, libre de cargos, a cualquier persona que obtenga una copia
de este software y de los archivos de documentación asociados (el "Software"),
a utilizar el Software sin restricción, incluyendo sin limitación los derechos
a usar, copiar, modificar, fusionar, publicar, distribuir, sublicenciar, y/o vender
copias del Software, y a permitir a las personas a las que se les proporcione el Software
a hacer lo mismo...
```

---

## 👨‍💻 Autores

### Equipo de Desarrollo
- **Carlos Julio Vergel Wilches** - [carlosjuliovergelwilches@gmail.com](mailto:carlosjuliovergelwilches@gmail.com)
- **Duvan Arley Ramirez Duran** - [duvanramirezja10@gmail.com](mailto:duvanramirezja10@gmail.com)
- **Diego Alejandro Fernandez Carvajal** - [fernandezdiego1003.faria@gmail.com](mailto:fernandezdiego1003.faria@gmail.com)

### Institución
**Universidad de Pamplona** - Colombia  
*Facultad de Ingenierías y Arquitectura*  
*Programa de Ingeniería de Sistemas*

### Agradecimientos
- **Spotify** por proporcionar una API robusta para desarrolladores
- **Comunidad de React** por las herramientas y librerías de código abierto
- **Nuestros mentores y profesores** por la guía académica

---

## 📚 Referencias Académicas

Este proyecto se basa en investigaciones sobre:
1. **Transformación digital de la industria musical** - Evolución del streaming
2. **Psicología de comunidades en línea** - Engagement y participación
3. **Tecnologías web modernas** - React, APIs REST, autenticación OAuth

### Publicaciones relacionadas
- Guo, X. (2023). "The Evolution of the Music Industry in the Digital Age: From Records to Streaming". *Journal of Sociology and Ethnology*.
- Panqueva, W. A. & Páez, J. A. "Plataforma telemática para la optimización de procesos en comunidades de apoyo de streamers".
- North, D. C. (1993). "Instituciones, cambio institucional y desempeño económico". *Fondo de Cultura Económica*.

### Recursos técnicos
- [Spotify Web API Documentation](https://developer.spotify.com/documentation/web-api/)
- [React Documentation](https://reactjs.org/docs/getting-started.html)
- [OAuth 2.0 Authorization Framework](https://tools.ietf.org/html/rfc6749)

---

## 📞 Contacto y Soporte

- **Issues técnicos:** [GitHub Issues](https://github.com/DiegoFernandezCarv/reminiscense-React/issues)
- **Consultas académicas:** [carlosjuliovergelwilches@gmail.com](mailto:carlosjuliovergelwilches@gmail.com)
- **Propuestas de colaboración:** [fernandezdiego1003.faria@gmail.com](mailto:fernandezdiego1003.faria@gmail.com)

---

> **"La música crea comunidad, la tecnología la amplifica"** - Equipo Réminiscense

*Última actualización: Diciembre 2025*

