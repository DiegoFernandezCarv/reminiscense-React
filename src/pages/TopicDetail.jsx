import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import { useAuthStore } from '../store/authStore';
import { MessageSquare, ArrowLeft, Send, User } from 'lucide-react';

const TopicDetail = () => {
  const { id } = useParams(); // Obtenemos el ID de la URL
  const navigate = useNavigate();
  const { token } = useAuthStore();

  const [topic, setTopic] = useState(null);
  const [posts, setPosts] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);

  // Cargar datos del tema y sus respuestas
  useEffect(() => {
    fetchTopicData();
  }, [id]);

  const fetchTopicData = async () => {
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/forum/topics/${id}/`);
      if (!res.ok) throw new Error('Tema no encontrado');
      const data = await res.json();
      
      setTopic(data);
      // Asumiendo que tu serializer de Topic incluye "posts" anidados
      // Si no, tendrías que hacer otro fetch a /api/forum/posts/?topic={id}
      setPosts(data.posts || []); 
      setLoading(false);
    } catch (err) {
      console.error(err);
      navigate('/forum'); // Si falla, volver al foro
    }
  };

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
          topic: id, // El ID del tema actual
          content: newComment
        })
      });

      if (res.ok) {
        setNewComment(''); // Limpiar caja
        fetchTopicData();  // Recargar mensajes
      } else {
        // Si falla, mostramos por qué
        const errorData = await res.json();
        console.error("Error API:", errorData);
        alert("No se pudo enviar: " + JSON.stringify(errorData));
      }
    } catch (err) {
      console.error("Error Red:", err);
      alert("Error de conexión. Revisa la consola.");
    }
  };

  if (loading) return <div className="text-white p-10">Cargando conversación...</div>;

  return (
    <MainLayout>
      <div className="flex flex-col gap-6 pt-6 px-6 md:px-10 text-white min-h-screen pb-24">
        
        {/* VOLVER */}
        <button onClick={() => navigate('/forum')} className="flex items-center gap-2 text-gray-400 hover:text-white w-fit">
          <ArrowLeft size={20} /> Volver al Foro
        </button>

        {/* TÍTULO DEL TEMA */}
        <div className="bg-[#181818] p-6 rounded-xl border border-white/10">
          <h1 className="text-3xl font-bold text-white mb-2">{topic.title}</h1>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <User size={16} /> Publicado por <span className="text-green-500">{topic.author_username}</span>
            <span>• {new Date(topic.created_at).toLocaleDateString()}</span>
          </div>
        </div>

        {/* LISTA DE RESPUESTAS (CHAT) */}
        <div className="flex flex-col gap-4">
          {posts.length > 0 ? (
            posts.map((post) => (
              <div key={post.id} className="bg-[#121212] p-4 rounded-lg border border-white/5 flex gap-4">
                <div className="bg-gray-700 w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0">
                  <User size={20} />
                </div>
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
            <p className="text-center text-gray-600 py-10">Nadie ha respondido aún. ¡Sé el primero!</p>
          )}
        </div>

        {/* CAJA PARA RESPONDER */}
        <div className="bg-[#181818] p-4 rounded-xl border border-white/10 mt-4 sticky bottom-6 shadow-2xl">
          <form onSubmit={handleReply} className="flex gap-4">
            <input 
              type="text" 
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Escribe tu respuesta aquí..." 
              className="flex-1 bg-[#0a0a0a] border border-white/10 rounded-full px-6 py-3 text-white focus:border-green-500 outline-none"
            />
            <button type="submit" className="bg-green-500 hover:bg-green-400 text-black p-3 rounded-full transition-colors">
              <Send size={20} />
            </button>
          </form>
        </div>

      </div>
    </MainLayout>
  );
};

export default TopicDetail;