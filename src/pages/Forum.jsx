import React from 'react';
import { useNavigate } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import { MessageCircle, Users, Hash } from 'lucide-react';

const ForumPage = () => {
  const navigate = useNavigate();

  // Configuración de navegación (Foro activo)
  const navFilters = [
    { label: 'Todo', path: '/', isActive: false },
    { label: 'Música', path: '/music', isActive: false },
    { label: 'Foro', path: '/forum', isActive: true }
  ];

  // Datos simulados
  const topics = [
    { title: 'Mejores lanzamientos de 2024', author: 'Carlos', replies: 120, tag: 'Discusión' },
    { title: '¿Qué opinan del nuevo álbum de Shakira?', author: 'Ana', replies: 45, tag: 'Pop' },
    { title: 'Busco recomendaciones de Jazz', author: 'JazzFan', replies: 12, tag: 'Recomendaciones' },
  ];

  return (
    <MainLayout>
      <div className="flex flex-col gap-6 pt-4 px-6 md:px-8">
        
        {/* BARRA DE NAVEGACIÓN */}
        <div className="flex items-center gap-3 sticky top-0 z-10 py-2 -mx-2 px-2">
          {navFilters.map((filter) => (
            <button
              key={filter.label}
              onClick={() => navigate(filter.path)}
              className={`px-4 py-1.5 rounded-full text-sm font-bold transition-all border ${
                filter.isActive
                  ? 'bg-white text-black border-white'
                  : 'bg-white/10 text-white border-transparent hover:bg-white/20'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>

        {/* CONTENIDO DEMO */}
        <div className="max-w-4xl">
          <div className="flex items-center justify-between mb-6">
             <h2 className="text-2xl font-bold text-white">Comunidad</h2>
             <button className="bg-white text-black px-4 py-2 rounded-full font-bold text-sm">Nuevo Tema</button>
          </div>

          <div className="space-y-4">
            {topics.map((topic, index) => (
              <div key={index} className="bg-[#181818] p-4 rounded-lg hover:bg-[#282828] transition-colors cursor-pointer border border-white/5">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-bold text-white mb-1">{topic.title}</h3>
                    <p className="text-sm text-gray-400">Publicado por <span className="text-white">{topic.author}</span></p>
                  </div>
                  <span className="bg-white/10 text-white text-xs px-2 py-1 rounded">{topic.tag}</span>
                </div>
                <div className="flex gap-4 mt-4 text-gray-500 text-sm">
                  <span className="flex items-center gap-1"><MessageCircle size={14}/> {topic.replies} respuestas</span>
                  <span className="flex items-center gap-1"><Users size={14}/> 5 participantes</span>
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