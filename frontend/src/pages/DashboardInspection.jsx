import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Home, Edit, LogOut, BarChart2, Film, Plus, Search, Trash2,
  X, Check, AlertCircle, ChevronRight, TrendingUp, Loader
} from 'lucide-react';

const URL_BASE_API = 'http://localhost:5001';

// Composant Stat Card
const StatCard = ({ icon: Icon, label, value, trend, color }) => (
  <div className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br ${color} p-6 shadow-lg hover:shadow-2xl transition-all duration-300`}>
    <div className="absolute inset-0 opacity-0 group-hover:opacity-5 transition-opacity" />
    <div className="flex items-center justify-between mb-4">
      <h3 className="text-sm font-medium text-white/80">{label}</h3>
      <div className="p-3 bg-white/20 rounded-lg group-hover:bg-white/30 transition-colors">
        <Icon className="text-white" size={20} />
      </div>
    </div>
    <div className="flex items-baseline gap-2">
      <p className="text-3xl font-bold text-white">{value}</p>
      {trend && (
        <div className="flex items-center gap-1 text-green-100 text-sm">
          <TrendingUp size={16} />
          {trend}
        </div>
      )}
    </div>
  </div>
);

// Composant Film Card
const FilmCard = ({ film, onEdit, onDelete, isLoading }) => (
  <div className="group overflow-hidden rounded-2xl bg-white shadow-md hover:shadow-2xl transition-all duration-300">
    <div className="relative h-48 overflow-hidden bg-gray-200">
      <img
        src={film.image?.startsWith('http') ? film.image : `${URL_BASE_API}/${film.image}`}
        alt={film.titre}
        className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-300"
        onError={(e) => {
          e.target.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
        <p className="text-white text-sm font-medium">{film.description}</p>
      </div>
    </div>
    <div className="p-5">
      <h3 className="text-lg font-bold text-gray-900 mb-1">{film.titre}</h3>
      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <span className="font-medium">Réalisateur:</span>
          <span>{film.realisateur}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <span className="font-medium">Producteur:</span>
          <span>{film.producteur}</span>
        </div>
      </div>
      <div className="flex gap-2 pt-4 border-t border-gray-100">
        <button
          onClick={() => onEdit(film)}
          disabled={isLoading}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg font-medium hover:bg-blue-100 transition-colors disabled:opacity-50"
        >
          <Edit size={16} />
          Modifier
        </button>
        <button
          onClick={() => onDelete(film._id)}
          disabled={isLoading}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg font-medium hover:bg-red-100 transition-colors disabled:opacity-50"
        >
          <Trash2 size={16} />
          Supprimer
        </button>
      </div>
    </div>
  </div>
);

// Formulaire Film
const FilmForm = ({ film, onChange, onSubmit, isLoading, buttonText = "Ajouter le film" }) => (
  <form onSubmit={onSubmit} className="space-y-5">
    <div>
      <label className="block text-sm font-semibold text-gray-700 mb-2">Titre du film</label>
      <input
        type="text"
        value={film.titre}
        onChange={(e) => onChange({ ...film, titre: e.target.value })}
        placeholder="Ex: Inception"
        className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all outline-none"
        required
      />
    </div>

    <div>
      <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
      <textarea
        value={film.description}
        onChange={(e) => onChange({ ...film, description: e.target.value })}
        placeholder="Décrivez le film..."
        className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all outline-none min-h-24 resize-none"
        required
      />
    </div>

    <div className="grid grid-cols-2 gap-4">
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Réalisateur</label>
        <input
          type="text"
          value={film.realisateur}
          onChange={(e) => onChange({ ...film, realisateur: e.target.value })}
          placeholder="Nom du réalisateur"
          className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all outline-none"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Producteur</label>
        <input
          type="text"
          value={film.producteur}
          onChange={(e) => onChange({ ...film, producteur: e.target.value })}
          placeholder="Nom du producteur"
          className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all outline-none"
          required
        />
      </div>
    </div>

    <div>
      <label className="block text-sm font-semibold text-gray-700 mb-2">Image du film</label>
      <div className="relative">
        <input
          type="file"
          onChange={(e) => onChange({ ...film, image: e.target.files[0] })}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          accept="image/*"
          required
        />
        <div className="px-4 py-3 rounded-lg border-2 border-dashed border-gray-300 text-center hover:border-blue-500 transition-colors">
          <p className="text-gray-600 text-sm">
            {film.image?.name ? `✓ ${film.image.name}` : 'Cliquez pour sélectionner une image'}
          </p>
        </div>
      </div>
    </div>

    <button
      type="submit"
      disabled={isLoading}
      className="w-full px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 transition-all duration-200 flex items-center justify-center gap-2"
    >
      {isLoading ? (
        <>
          <Loader size={20} className="animate-spin" />
          En cours...
        </>
      ) : (
        <>
          <Plus size={20} />
          {buttonText}
        </>
      )}
    </button>
  </form>
);

export default function DashboardInspection({ user, onLogout }) {
  const navigate = useNavigate();
  const [films, setFilms] = useState([]);
  const [activeMenu, setActiveMenu] = useState('statistiques');
  const [newFilm, setNewFilm] = useState({ titre: '', description: '', realisateur: '', producteur: '', image: null });
  const [searchTerm, setSearchTerm] = useState('');
  const [editingFilm, setEditingFilm] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchFilms();
  }, []);

  const fetchFilms = async () => {
    try {
      const response = await axios.get(`${URL_BASE_API}/api/films`);
      setFilms(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Erreur:', error);
      setError('Impossible de charger les films');
    }
  };

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };


const handleAddFilm = async (e) => {
  e.preventDefault();
  setIsLoading(true);
  try {
    const formData = new FormData();
    formData.append('titre', newFilm.titre);
    formData.append('description', newFilm.description);
    formData.append('realisateur', newFilm.realisateur);
    formData.append('producteur', newFilm.producteur);
    if (newFilm.image) formData.append('image', newFilm.image);

    const response = await axios.post(`${URL_BASE_API}/api/films`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      withCredentials: true  // ✅ Envoie le cookie de session
    });

    setFilms([...films, response.data.film]);
    setNewFilm({ titre: '', description: '', realisateur: '', producteur: '', image: null });
    showNotification('Film ajouté avec succès! ✅', 'success');
  } catch (error) {
    showNotification(error.response?.data?.message || 'Erreur lors de l\'ajout', 'error');
  } finally {
    setIsLoading(false);
  }
};

const handleDeleteFilm = async (filmId) => {
  if (!window.confirm('Êtes-vous sûr?')) return;
  setIsLoading(true);
  try {
    await axios.delete(`${URL_BASE_API}/api/films/${filmId}`, {
      withCredentials: true  // ✅ Envoie le cookie de session
    });
    setFilms(films.filter(f => f._id !== filmId));
    showNotification('Film supprimé! ✅', 'success');
  } catch (error) {
    showNotification('Erreur: ' + (error.response?.data?.message || error.message), 'error');
  } finally {
    setIsLoading(false);
  }
};

  const filteredFilms = films.filter(film =>
    (film.titre || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (film.realisateur || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const renderContent = () => {
    switch (activeMenu) {
      case 'statistiques':
        return (
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Tableau de bord</h1>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              <StatCard
                icon={BarChart2}
                label="Films catalogués"
                value={films.length}
                trend="+10%"
                color="from-emerald-500 to-emerald-600"
              />
              <StatCard
                icon={Film}
                label="Total films"
                value={films.length}
                color="from-blue-500 to-blue-600"
              />
            </div>
          </div>
        );

      case 'ajouterFilm':
        return (
          <div className="max-w-2xl">
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Ajouter un film</h1>
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <FilmForm
                film={newFilm}
                onChange={setNewFilm}
                onSubmit={handleAddFilm}
                isLoading={isLoading}
                buttonText="+ Ajouter le film"
              />
            </div>
          </div>
        );

      case 'afficherCatalogues':
        return (
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Catalogue des films</h1>

            <div className="mb-6 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Rechercher par titre ou réalisateur..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all outline-none"
              />
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 flex items-center gap-2">
                <AlertCircle size={20} />
                {error}
              </div>
            )}

            {filteredFilms.length === 0 ? (
              <div className="text-center py-12">
                <Film size={48} className="mx-auto text-gray-300 mb-4" />
                <p className="text-gray-500 text-lg">Aucun film trouvé</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredFilms.map((film) => (
                  <FilmCard
                    key={film._id}
                    film={film}
                    onEdit={setEditingFilm}
                    onDelete={handleDeleteFilm}
                    isLoading={isLoading}
                  />
                ))}
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="fixed left-0 top-0 h-screen w-72 bg-gradient-to-b from-emerald-600 to-emerald-700 text-white shadow-xl overflow-y-auto">
        <div className="p-8">
          <div className="mb-8">
            <div className="h-12 w-12 bg-white/20 rounded-xl flex items-center justify-center mb-4">
              <Film size={24} className="text-white" />
            </div>
            <h2 className="text-xl font-bold">INSPECTION</h2>
            <p className="text-emerald-100 text-sm">Gestion Films</p>
          </div>

          <div className="mb-8 pb-8 border-b border-emerald-500/50">
            <div className="w-16 h-16 rounded-xl mb-4 object-cover border-4 border-white/20 bg-white/10 flex items-center justify-center">
              <span className="text-2xl font-bold">{user?.name?.charAt(0)}</span>
            </div>
            <h3 className="font-semibold text-lg">{user?.name}</h3>
            <p className="text-emerald-100 text-sm">Responsable Inspection</p>
          </div>

          <nav className="space-y-2">
            {[
              { id: 'statistiques', label: 'Statistiques', icon: BarChart2 },
              { id: 'ajouterFilm', label: 'Ajouter un film', icon: Plus },
              { id: 'afficherCatalogues', label: 'Catalogue', icon: Film }
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveMenu(id)}
                className={`w-full text-left px-4 py-3 rounded-lg transition-all duration-200 flex items-center gap-3 ${
                  activeMenu === id
                    ? 'bg-white/20 text-white'
                    : 'text-emerald-100 hover:bg-white/10'
                }`}
              >
                <Icon size={20} />
                <span className="font-medium">{label}</span>
                {activeMenu === id && <ChevronRight size={16} className="ml-auto" />}
              </button>
            ))}
          </nav>

          <div className="mt-auto pt-8 border-t border-emerald-500/50 space-y-2">
            <button
              onClick={() => navigate('/')}
              className="w-full text-left px-4 py-3 rounded-lg text-emerald-100 hover:bg-white/10 transition-all flex items-center gap-3"
            >
              <Home size={20} />
              Accueil
            </button>
            <button
              onClick={onLogout}
              className="w-full text-left px-4 py-3 rounded-lg text-emerald-100 hover:bg-white/10 transition-all flex items-center gap-3"
            >
              <LogOut size={20} />
              Déconnexion
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 ml-72 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-8 py-6">
          <h1 className="text-2xl font-bold text-gray-900">
            Bienvenue, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-gray-600 mt-1">Gérez vos films et inspections</p>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-auto p-8">
          {renderContent()}
        </div>
      </div>

      {/* Notification Toast */}
      {notification && (
        <div
          className={`fixed bottom-6 right-6 px-6 py-4 rounded-lg shadow-lg text-white flex items-center gap-3 animate-in slide-in-from-bottom ${
            notification.type === 'success' ? 'bg-green-500' : 'bg-red-500'
          }`}
        >
          {notification.type === 'success' ? (
            <Check size={20} />
          ) : (
            <AlertCircle size={20} />
          )}
          {notification.message}
        </div>
      )}
    </div>
  );
}