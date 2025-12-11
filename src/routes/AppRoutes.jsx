import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import Home from '../pages/Home';
import Library from '../pages/Library';
import Login from '../pages/Auth/Login';
import Register from '../pages/Auth/Register';
import ForgotPassword from '../pages/Auth/ForgotPassword';
import ResetPasswordConfirm from '../pages/Auth/ResetPasswordConfirm';
import SpotifyCallback from '../pages/Auth/SpotifyCallback';
import Profile from '../pages/Profile';
import SearchPage from '../pages/SearchPage';
import Playlist from '../pages/Playlist';
import Artist from '../pages/Artist';
import Recent from '../pages/Recent';
import AlbumPage from '../pages/AlbumPage';
import MusicPage from '../pages/Music';
import ForumPage from '../pages/Forum'; 
import Queue from '../pages/Queue';
import MapPage from '../pages/Map'; 
import TopicDetail from '../pages/TopicDetail';

const PrivateRoute = ({ children }) => {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? children : <Navigate to="/login" />;
};

const AppRoutes = () => {
  return (
    <Routes>
      {/* Rutas públicas */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/password-reset/confirm/:uid/:token" element={<ResetPasswordConfirm />} />
      <Route path="/spotify/callback" element={<SpotifyCallback />} />
      <Route path="/callback" element={<SpotifyCallback />} />
      
      {/* Rutas protegidas */}
      <Route path="/" element={<PrivateRoute><Home /></PrivateRoute>} />
      <Route path="/library" element={<PrivateRoute><Library /></PrivateRoute>} />
      <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
      <Route path="/music" element={<PrivateRoute><MusicPage /></PrivateRoute>} />
      <Route path="/forum" element={<PrivateRoute><ForumPage /></PrivateRoute>} />
      <Route path="/search" element={<SearchPage />} />
      <Route path="/recent" element={<PrivateRoute><Recent /></PrivateRoute>} />
      <Route path="/artist/:id" element={<Artist />} />
      <Route path="/playlist/:id" element={<Playlist />} />
      <Route path="album/:id" element={<AlbumPage />} />
      <Route path="/queue" element={<PrivateRoute><Queue /></PrivateRoute>} />
      <Route path="/map" element={<PrivateRoute><MapPage /></PrivateRoute>} />
      <Route path="/forum/topic/:id" element={<PrivateRoute><TopicDetail /></PrivateRoute>} /> 

      
      {/* Ruta 404 */}
      <Route path="*" element={
        <div className="min-h-screen flex items-center justify-center bg-primary text-white">
          <div className="text-center">
            <h1 className="text-4xl font-bold mb-4">404</h1>
            <p className="text-xl mb-6">Página no encontrada</p>
            <Link to="/" className="btn-primary px-6 py-3">
              Volver al inicio
            </Link>
          </div>
        </div>
      } />
    </Routes>
  );
};

export default AppRoutes;