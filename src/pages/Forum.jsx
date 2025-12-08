import React from 'react';
import { useNavigate } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import { MessageCircle, Users, Hash } from 'lucide-react';

/**
 * Página del Foro - Comunidad de discusión musical
 * 
 * Características principales:
 * - Interfaz de foro para discusiones musicales
 * - Sistema de navegación entre secciones (Foro activo)
 * - Lista de temas de discusión con estadísticas
 * - Creación de nuevos temas (funcionalidad básica)
 * - Diseño inspirado en comunidades online modernas
 * - Integración con el layout principal de la aplicación
 * 
 * @component
 * @returns {JSX.Element} Página del foro completa
 * 
 * @example
 * // Navegación a la página
 * navigate('/forum');
 * 
 * @routing
 * - Path: `/forum`
 * 
 * @features
 * - Filtros de navegación entre secciones de la app
 * - Lista de temas con información detallada
 * - Indicadores visuales de actividad (respuestas, participantes)
 * - Botón para creación de nuevos temas
 * - Diseño responsive con sticky navigation
 * - Estados hover para elementos interactivos
 * 
 * @note
 * Esta es una versión demo/demostrativa del foro con datos simulados.
 * En producción, se integraría con un backend real para:
 * - Gestión de usuarios y perfiles
 * - Sistema de threads y comentarios reales
 * - Moderación de contenido
 * - Búsqueda y filtrado avanzado
 * - Notificaciones y seguimiento de temas
 */
const ForumPage = () => {
  const navigate = useNavigate();

  // ========== CONFIGURACIÓN DE NAVEGACIÓN ==========
  
  /**
   * Filtros de navegación entre secciones principales de la aplicación
   * Cada filtro incluye:
   * - label: Texto visible del filtro
   * - path: Ruta a la que navega
   * - isActive: Indica si esta sección está activa actualmente
   * 
   * @type {Array<Object>}
   */
  const navFilters = [
    { label: 'Todo', path: '/', isActive: false },
    { label: 'Música', path: '/music', isActive: false },
    { label: 'Foro', path: '/forum', isActive: true }
  ];

  // ========== DATOS SIMULADOS ==========
  
  /**
   * Temas de discusión simulados para demostración
   * Cada tema incluye:
   * - title: Título del tema de discusión
   * - author: Autor del tema
   * - replies: Número de respuestas
   * - tag: Categoría o etiqueta del tema
   * 
   * @type {Array<Object>}
   */
  const topics = [
    { 
      title: 'Mejores lanzamientos de 2024', 
      author: 'Carlos', 
      replies: 120, 
      tag: 'Discusión' 
    },
    { 
      title: '¿Qué opinan del nuevo álbum de Shakira?', 
      author: 'Ana', 
      replies: 45, 
      tag: 'Pop' 
    },
    { 
      title: 'Busco recomendaciones de Jazz', 
      author: 'JazzFan', 
      replies: 12, 
      tag: 'Recomendaciones' 
    },
  ];

  return (
    <MainLayout>
      <div className="flex flex-col gap-6 pt-4 px-6 md:px-8">
        
        {/* --- BARRA DE NAVEGACIÓN STICKY --- */}
        <div className="flex items-center gap-3 sticky top-0 z-10 py-2 -mx-2 px-2 bg-[#121212]/95 backdrop-blur-sm">
          {navFilters.map((filter) => (
            <button
              key={filter.label}
              onClick={() => navigate(filter.path)}
              className={`px-4 py-1.5 rounded-full text-sm font-bold transition-all border ${
                filter.isActive
                  ? 'bg-white text-black border-white'
                  : 'bg-white/10 text-white border-transparent hover:bg-white/20'
              }`}
              aria-label={`Navegar a ${filter.label}`}
              aria-current={filter.isActive ? 'page' : undefined}
            >
              {filter.label}
            </button>
          ))}
        </div>

        {/* --- CONTENIDO PRINCIPAL DEL FORO --- */}
        <div className="max-w-4xl mx-auto w-full">
          {/* Encabezado con acciones */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">Comunidad</h2>
            <button 
              className="bg-white text-black px-4 py-2 rounded-full font-bold text-sm hover:bg-gray-200 transition-colors"
              onClick={() => toast('Función de nuevo tema próximamente', { icon: '💬' })}
              aria-label="Crear nuevo tema de discusión"
            >
              Nuevo Tema
            </button>
          </div>

          {/* Lista de Temas */}
          <div className="space-y-4">
            {topics.map((topic, index) => (
              <div 
                key={index} 
                className="bg-[#181818] p-4 rounded-lg hover:bg-[#282828] transition-colors cursor-pointer border border-white/5 group"
                onClick={() => console.log(`Abrir tema: ${topic.title}`)}
                role="article"
                aria-label={`Tema: ${topic.title}, Autor: ${topic.author}, Respuestas: ${topic.replies}`}
              >
                {/* Cabecera del tema */}
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="text-lg font-bold text-white mb-1 group-hover:text-green-400 transition-colors">
                      {topic.title}
                    </h3>
                    <p className="text-sm text-gray-400">
                      Publicado por <span className="text-white font-medium">{topic.author}</span>
                    </p>
                  </div>
                  {/* Etiqueta de categoría */}
                  <span 
                    className="bg-white/10 text-white text-xs px-2 py-1 rounded capitalize"
                    aria-label={`Categoría: ${topic.tag}`}
                  >
                    {topic.tag}
                  </span>
                </div>
                
                {/* Estadísticas del tema */}
                <div className="flex gap-4 mt-4 text-gray-500 text-sm">
                  <span className="flex items-center gap-1" aria-label={`${topic.replies} respuestas`}>
                    <MessageCircle size={14} aria-hidden="true"/>
                    {topic.replies} respuestas
                  </span>
                  <span className="flex items-center gap-1" aria-label="5 participantes">
                    <Users size={14} aria-hidden="true"/>
                    5 participantes
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </MainLayout>
  );
};

export default ForumPage;
