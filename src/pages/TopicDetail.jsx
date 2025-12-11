import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import { useAuthStore } from '../store/authStore';
import { MessageSquare, ArrowLeft, Send, User } from 'lucide-react';

/**
 * Componente TopicDetail - Vista de Detalle de Discusión
 * 
 * Funcionalidades principales:
 * - Visualización completa de un tema del foro y su hilo de conversación
 * - Listado cronológico de respuestas (posts) de otros usuarios
 * - Formulario para enviar nuevas respuestas en tiempo real
 * - Navegación de retorno al listado general del foro
 * 
 * @component
 * @returns {JSX.Element} Página de detalle del tema
 * 
 * @example
 * // Ruta dinámica controlada por React Router
 * <Route path="/forum/topic/:id" element={<TopicDetail />} />
 * 
 * @routing
 * - Path: `/forum/topic/:id`
 * - Param: `id` (Identificador único del tema)
 * 
 * @features
 * - Recuperación dinámica de datos basada en URL param
 * - Protección de rutas de escritura (requiere token para responder)
 * - Interfaz tipo chat para facilitar la lectura del hilo
 * - Manejo de estados de carga y errores de red
 * 
 * @flow
 * 1. Obtención del ID del tema desde la URL
 * 2. Fetch inicial de datos del tema y sus respuestas asociadas
 * 3. Renderizado de la conversación
 * 4. Interacción del usuario: Envío de respuesta -> Recarga de datos
 */
const TopicDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuthStore();

  // Estados de datos y control de interfaz
  const [topic, setTopic] = useState(null);
  const [posts, setPosts] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);

  // ========== GESTIÓN DE DATOS (API) ==========

  /**
   * Efecto de montaje y cambio de ID
   * Dispara la carga de datos del tema seleccionado
   */
  useEffect(() => {
    fetchTopicData();
  }, [id]);

  /**
   * Obtiene los detalles del tema y sus respuestas desde el backend
   * Redirige al foro principal si el tema no existe o hay error
   */
  const fetchTopicData = async () => {
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/forum/topics/${id}/`);
      
      if (!res.ok) throw new Error('Tema no encontrado');
      
      const data = await res.json();
      setTopic(data);
      // Asigna los posts anidados o un array vacío si no existen
      setPosts(data.posts || []); 
      setLoading(false);

    } catch (err) {
      console.error(err);
      navigate('/forum');
    }
  };

  /**
   * Maneja el envío de una nueva respuesta al hilo
   * Requiere autenticación (token) válida
   * 
   * @param {Event} e - Evento del formulario
   */
  const handleReply = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      const res = await fetch('http://127.0.0.1:8000/api/forum/posts/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          topic: id, // Vincula la respuesta al ID del tema actual
          content: newComment
        })
      });

      if (res.ok) {
        setNewComment(''); // Limpiar input
        fetchTopicData();  // Actualizar la vista con el nuevo mensaje
      } else {
        const errorData = await res.json();
        console.error("Error API:", errorData);
        alert("No se pudo enviar: " + JSON.stringify(errorData));
      }
    } catch (err) {
      console.error("Error Red:", err);
      alert("Error de conexión. Revisa la consola.");
    }
  };

  if (loading) return <div className="text-white p-10 text-center">Cargando conversación...</div>;

  return (
    <MainLayout>
      <div className="flex flex-col gap-6 pt-6 px-6 md:px-10 text-white min-h-screen pb-24">
        
        {/* --- 1. NAVEGACIÓN DE RETORNO --- */}
        <button 
          onClick={() => navigate('/forum')} 
          className="flex items-center gap-2 text-gray-400 hover:text-white w-fit transition-colors"
          aria-label="Volver al foro principal"
        >
          <ArrowLeft size={20} /> Volver al Foro
        </button>

        {/* --- 2. ENCABEZADO DEL TEMA --- */}
        <div className="bg-[#181818] p-6 rounded-xl border border-white/10">
          <h1 className="text-3xl font-bold text-white mb-2">{topic.title}</h1>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <User size={16} /> Publicado por <span className="text-green-500">{topic.author_username}</span>
            <span>• {new Date(topic.created_at).toLocaleDateString()}</span>
          </div>
        </div>

        {/* --- 3. HILO DE CONVERSACIÓN (POSTS) --- */}
        <div className="flex flex-col gap-4">
          {posts.length > 0 ? (
            posts.map((post) => (
              <div key={post.id} className="bg-[#121212] p-4 rounded-lg border border-white/5 flex gap-4">
                {/* Avatar del usuario */}
                <div className="bg-gray-700 w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0">
                  <User size={20} />
                </div>
                
                {/* Contenido del mensaje */}
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-gray-300">{post.author_username}</span>
                    <span className="text-xs text-gray-600">{new Date(post.created_at).toLocaleString()}</span>
                  </div>
                  <p className="text-gray-300 leading-relaxed">{post.content}</p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-center text-gray-600 py-10 italic">Nadie ha respondido aún. ¡Sé el primero!</p>
          )}
        </div>

        {/* --- 4. FORMULARIO DE RESPUESTA (STICKY) --- */}
        <div className="bg-[#181818] p-4 rounded-xl border border-white/10 mt-4 sticky bottom-6 shadow-2xl z-10">
          <form onSubmit={handleReply} className="flex gap-4">
            <input 
              type="text" 
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Escribe tu respuesta aquí..." 
              className="flex-1 bg-[#0a0a0a] border border-white/10 rounded-full px-6 py-3 text-white focus:border-green-500 outline-none transition-colors"
            />
            <button 
              type="submit" 
              className="bg-green-500 hover:bg-green-400 text-black p-3 rounded-full transition-colors flex items-center justify-center"
              title="Enviar respuesta"
            >
              <Send size={20} />
            </button>
          </form>
        </div>

      </div>
    </MainLayout>
  );
};

export default TopicDetail;