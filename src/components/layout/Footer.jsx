import React from 'react';
import { Github, Twitter, Linkedin } from 'lucide-react';

/**
 * Componente Footer - Pie de página de la aplicación
 * 
 * Características:
 * - Diseño responsive con grid adaptable
 * - Secciones de navegación (Empresa, Comunidades)
 * - Enlaces a redes sociales con efectos hover
 * - Información de copyright y mensaje personalizado
 * - Efectos visuales consistentes con el tema de la aplicación
 * 
 * @component
 * @returns {JSX.Element} Componente de pie de página
 * 
 * @example
 * // Uso en el layout principal
 * <div className="flex flex-col min-h-screen">
 *   <Header />
 *   <main className="flex-1">...</main>
 *   <Footer />
 * </div>
 * 
 * @description
 * El footer se posiciona automáticamente al final de la página gracias a `mt-auto`.
 * Utiliza bordes y colores que complementan el tema principal de la aplicación.
 */
const Footer = () => {
  return (
    /**
     * Contenedor principal del footer
     * - `mt-auto`: Empuja el footer al fondo cuando hay poco contenido
     * - Bordes con transparencia para integración visual
     * - Padding responsive
     */
    <footer className="mt-auto px-6 py-8 border-t border-purple-500/10 text-gray-400">
      
      {/* Secciones de contenido del footer */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
        
        {/* Sección 1: Empresa */}
        <div>
          <h4 className="text-white font-bold mb-4">Empresa</h4>
          <ul className="space-y-2 text-sm">
            <li className="hover:text-purple-400 hover:underline cursor-pointer transition-colors">
              Acerca de
            </li>
            <li className="hover:text-purple-400 hover:underline cursor-pointer transition-colors">
              Empleo
            </li>
          </ul>
        </div>
        
        {/* Sección 2: Comunidades */}
        <div>
          <h4 className="text-white font-bold mb-4">Comunidades</h4>
          <ul className="space-y-2 text-sm">
            <li className="hover:text-purple-400 hover:underline cursor-pointer transition-colors">
              Para Artistas
            </li>
            <li className="hover:text-purple-400 hover:underline cursor-pointer transition-colors">
              Desarrolladores
            </li>
          </ul>
        </div>
        
        {/* Sección 3: Redes Sociales (ocupa 2 columnas en desktop) */}
        <div className="col-span-1 md:col-span-2 flex flex-col items-end">
          <div className="flex gap-4">
            {/* Botón de GitHub */}
            <button 
              className="p-3 bg-white/5 rounded-full hover:bg-purple-600 hover:text-white transition-all border border-white/5 hover:border-purple-500"
              aria-label="Visita nuestro GitHub"
              onClick={() => window.open('https://github.com/ReminiscenceTeam', '_blank')}
            >
              <Github size={20} />
            </button>
            
            {/* Botón de Twitter */}
            <button 
              className="p-3 bg-white/5 rounded-full hover:bg-purple-600 hover:text-white transition-all border border-white/5 hover:border-purple-500"
              aria-label="Síguenos en Twitter"
              onClick={() => window.open('https://twitter.com/ReminiscenceTeam', '_blank')}
            >
              <Twitter size={20} />
            </button>
            
            {/* Botón de LinkedIn */}
            <button 
              className="p-3 bg-white/5 rounded-full hover:bg-purple-600 hover:text-white transition-all border border-white/5 hover:border-purple-500"
              aria-label="Conéctate en LinkedIn"
              onClick={() => window.open('https://linkedin.com/company/reminiscence', '_blank')}
            >
              <Linkedin size={20} />
            </button>
          </div>
        </div>
      </div>
      
      {/* Línea divisoria y información de copyright */}
      <div className="pt-8 border-t border-purple-500/10 text-xs flex flex-col md:flex-row justify-between items-center gap-2 text-gray-500">
        {/* Año de copyright y nombre de la empresa */}
        <p>&copy; 2025 Reminiscence AB</p>
        
        {/* Mensaje personalizado del equipo */}
        <p>
          Made With <span className="text-purple-500">❤️</span> For you ReminicenceTeam
        </p>
      </div>
    </footer>
  );
};

export default Footer;