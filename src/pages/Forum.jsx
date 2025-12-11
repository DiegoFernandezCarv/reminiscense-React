import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import { Users, Hash, Loader, X, Plus, MessageSquare, Clock } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

/**
 * Componente ForumPage - Página Principal del Foro de la Comunidad
 * 
 * Funcionalidades principales:
 * - Visualización de categorías de discusión
 * - Listado de temas (topics) recientes creados por usuarios
 * - Funcionalidad para crear nuevos temas mediante modal
 * - Navegación entre secciones principales (Música, Foro, Mapa)
 * - Integración con autenticación para protección de escritura
 * 
 * @component
 * @returns {JSX.Element} Página principal del foro
 * 
 * @example
 * // Acceso a la página del foro
 * navigate('/forum');
 * 
 * @routing
 * - Path: `/forum`
 * 
 * @features
 * - Carga asíncrona de categorías y temas desde API Django
 * - Modal flotante para creación de contenido
 * - Validación de sesión (token) antes de publicar
 * - Diseño responsive con grids para categorías y lista para temas
 * 
 * @flow
 * 1. Render inicial con estado de carga (Loader)
 * 2. useEffect dispara fetchData() para obtener categorías y temas
 * 3. Renderizado de contenido principal
 * 4. Interacción: Abrir modal -> Crear Tema -> Refrescar lista
 */
const ForumPage = () => {
  const navigate = useNavigate();
  const { token } = useAuthStore(); 

  // Variables de estado para datos y UI
  const [categories, setCategories] = useState([]);
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Variables de estado para el Modal de creación
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTopicTitle, setNewTopicTitle] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ========== CONFIGURACIÓN DE NAVEGACIÓN ==========

  /**
   * Filtros de navegación superior (pills)
   * Define la estructura de las pestañas de navegación global
   * 
   * @type {Array<Object>}
   */
  const navFilters = [
    { label: 'Todo', path: '/', isActive: false },
    { label: 'Música', path: '/music', isActive: false },
    { label: 'Foro', path: '/forum', isActive: true },
    { label: 'Mapa', path: '/map', isActive: false }
  ];

  // ========== GESTIÓN DE DATOS (API) ==========

  /**
   * Efecto de montaje para cargar los datos iniciales
   */
  useEffect(() => {
    fetchData();
  }, []);

  /**
   * Obtiene las categorías y los temas desde el backend
   * Maneja la carga asíncrona y actualiza los estados correspondientes
   */
  const fetchData = async () => {
    try {
      // Petición de Categorías
      const resCat = await fetch('http://127.0.0.1:8000/api/forum/categories/');
      const dataCat = await resCat.json();
      const resultsCat = Array.isArray(dataCat) ? dataCat : dataCat.results || [];
      setCategories(resultsCat);
      
      // Preseleccionar la primera categoría para el formulario
      if (resultsCat.length > 0) setSelectedCategory(resultsCat[0].id);

      // Petición de Temas (Topics)
      const resTop = await fetch('http://127.0.0.1:8000/api/forum/topics/');
      const dataTop = await resTop.json();
      const resultsTop = Array.isArray(dataTop) ? dataTop : dataTop.results || [];
      setTopics(resultsTop); 

      setLoading(false);
    } catch (err) {
      console.error("Error cargando datos:", err);
      setLoading(false);
    }
  };

  /**
   * Maneja la creación de un nuevo tema en el foro
   * 
   * @param {Event} e - Evento del formulario
   * @requires token - Requiere que el usuario esté autenticado
   */
  const handleCreateTopic = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    if (!token) {
      alert("Error: No tienes sesión iniciada.");
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await fetch('http://127.0.0.1:8000/api/forum/topics/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: newTopicTitle,
          category: selectedCategory,
        })
      });

      if (!response.ok) throw new Error('Error al guardar');

      // Resetear estado y recargar datos tras éxito
      setIsModalOpen(false);
      setNewTopicTitle('');
      fetchData(); 
      alert("¡Tema creado! Aparecerá en la lista.");

    } catch (err) {
      alert("Error: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <MainLayout>
      <div className="flex flex-col gap-8 pt-6 px-6 md:px-10 text-white min-h-screen relative pb-24">
        
        {/* --- 1. BARRA DE NAVEGACIÓN SUPERIOR (FILTROS) --- */}
        <div className="flex items-center gap-3 py-2 mb-4" role="tablist" aria-label="Filtros de navegación principal">
          {navFilters.map((filter) => (
            <button
              key={filter.label}
              onClick={() => navigate(filter.path)}
              className={`px-4 py-1.5 rounded-full text-sm font-bold transition-all ${
                filter.isActive
                  ? 'bg-white text-black' 
                  : 'bg-gray-800 text-white hover:bg-gray-700'
              }`}
              role="tab"
              aria-selected={filter.isActive}
            >
              {filter.label}
            </button>
          ))}
        </div>

        {/* --- 2. ENCABEZADO DE SECCIÓN Y ACCIONES --- */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-white mb-1">Comunidad 🎵</h1>
            <p className="text-gray-400">Debate, comparte y descubre música.</p>
          </div>
          <button 
            className="bg-green-500 hover:bg-green-400 text-black px-5 py-2.5 rounded-full font-bold text-sm transition-all shadow-lg flex items-center gap-2"
            onClick={() => setIsModalOpen(true)}
            aria-label="Crear nuevo tema"
          >
            <Plus size={18} /> Nuevo Tema
          </button>
        </div>

        {/* --- 3. INDICADOR DE CARGA --- */}
        {loading && (
          <div className="text-center py-10">
            <Loader className="animate-spin inline text-green-500" />
          </div>
        )}

        {!loading && (
          <>
            {/* --- 4. GRID DE CATEGORÍAS --- */}
            <div>
              <h2 className="text-lg font-bold text-gray-300 mb-4 flex items-center gap-2">
                <Hash size={18} className="text-green-500" /> Categorías
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {categories.map((cat) => (
                  <div key={cat.id} className="bg-[#181818] p-4 rounded-lg border border-white/5 hover:border-green-500/50 transition cursor-pointer group">
                    <h3 className="font-bold text-white group-hover:text-green-400">{cat.name}</h3>
                    <p className="text-xs text-gray-500 mt-1">{cat.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* --- 5. LISTADO DE TEMAS RECIENTES --- */}
            <div>
              <h2 className="text-lg font-bold text-gray-300 mb-4 flex items-center gap-2">
                <MessageSquare size={18} className="text-blue-400" /> Discusiones Recientes
              </h2>
              
              <div className="flex flex-col gap-3">
                {topics.length > 0 ? (
                  topics.map((topic) => (
                    <div key={topic.id} className="bg-[#121212] p-4 rounded-lg border border-white/5 hover:bg-[#202020] transition flex justify-between items-center">
                      <div>
                        <h3 className="font-bold text-lg text-white">{topic.title}</h3>
                        <div className="flex gap-3 text-xs text-gray-500 mt-1">
                          <span className="text-green-500">
                            #{categories.find(c => c.id === topic.category)?.name || 'General'}
                          </span>
                          <span className="flex items-center gap-1">
                            <Users size={12}/> {topic.author_username || 'Admin'}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock size={12}/> {new Date(topic.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <button 
                        onClick={() => navigate(`/forum/topic/${topic.id}`)} 
                        className="text-gray-400 hover:text-white px-4 hover:underline"
                        aria-label={`Ver tema ${topic.title}`}
                      >
                        Ver →
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 italic">No hay temas aún. ¡Sé el primero!</p>
                )}
              </div>
            </div>
          </>
        )}

        {/* --- 6. MODAL DE CREACIÓN DE TEMA --- */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-[#282828] w-full max-w-md rounded-2xl border border-white/10 shadow-2xl animate-in fade-in zoom-in duration-200">
              {/* Header del Modal */}
              <div className="p-4 border-b border-white/10 flex justify-between items-center">
                <h3 className="font-bold text-white">Crear Nuevo Tema</h3>
                <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white">
                  <X size={20} />
                </button>
              </div>
              
              {/* Formulario */}
              <form onSubmit={handleCreateTopic} className="p-6 flex flex-col gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase">Título</label>
                  <input 
                    type="text" 
                    value={newTopicTitle} 
                    onChange={(e) => setNewTopicTitle(e.target.value)} 
                    className="w-full bg-[#121212] border border-white/10 rounded-lg p-3 text-white focus:border-green-500 outline-none mt-1" 
                    required 
                    placeholder="Escribe algo interesante..." 
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-400 uppercase">Categoría</label>
                  <select 
                    value={selectedCategory} 
                    onChange={(e) => setSelectedCategory(e.target.value)} 
                    className="w-full bg-[#121212] border border-white/10 rounded-lg p-3 text-white focus:border-green-500 outline-none mt-1"
                  >
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
                <button 
                  type="submit" 
                  disabled={isSubmitting} 
                  className="w-full py-3 rounded-full font-bold bg-green-500 text-black hover:bg-green-400 transition-colors mt-2"
                >
                  {isSubmitting ? 'Publicando...' : 'Publicar'}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default ForumPage;