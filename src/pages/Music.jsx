import React from 'react';
import { useNavigate } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import { Disc, Mic2, Radio, Music2 } from 'lucide-react';

const MusicPage = () => {
  const navigate = useNavigate();

  // Configuración de navegación (Música activo)
  const navFilters = [
    { label: 'Todo', path: '/', isActive: false },
    { label: 'Música', path: '/music', isActive: true },
    { label: 'Foro', path: '/forum', isActive: false }
  ];

  // Datos simulados para demostración
  const categories = [
    { title: 'Nuevos Lanzamientos', color: 'from-purple-500 to-indigo-600', icon: Disc },
    { title: 'Podcasts', color: 'from-green-500 to-emerald-600', icon: Mic2 },
    { title: 'Radio en Vivo', color: 'from-blue-500 to-cyan-600', icon: Radio },
    { title: 'Géneros', color: 'from-pink-500 to-rose-600', icon: Music2 },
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
        <div>
          <h2 className="text-2xl font-bold text-white mb-4">Explorar Música</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.map((cat, index) => (
              <div 
                key={index} 
                className={`h-40 rounded-xl bg-gradient-to-br ${cat.color} p-4 relative overflow-hidden cursor-pointer hover:scale-[1.02] transition-transform`}
              >
                <h3 className="text-xl font-bold text-white relative z-10">{cat.title}</h3>
                <cat.icon 
                  size={64} 
                  className="absolute -bottom-2 -right-4 text-white/30 rotate-[25deg]" 
                />
              </div>
            ))}
          </div>
        </div>

      </div>
    </MainLayout>
  );
};

export default MusicPage;