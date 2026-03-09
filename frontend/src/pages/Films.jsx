import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Clock, MapPin, Film, Search, X, AlertCircle,
  Users, Play, Loader, RefreshCw
} from 'lucide-react';
import axios from 'axios';
import Footer from '../components/Footer';
import techno from '../assets/Ressources/techno.jpg';
import technoVidéo from '../assets/Ressources/technoVidéo.mp4';

const API_URL = 'http://localhost:5001';

// ✅ Construire l'URL de l'image correctement
const getImageUrl = (image) => {
  if (!image) return null;
  if (image.startsWith('http')) return image;
  const clean = image.startsWith('/') ? image.slice(1) : image;
  return `${API_URL}/${clean}`;
};

// ============================================================
// COMPOSANT : Carte d'une projection (planning + film associé)
// ============================================================
const PlanningFilmCard = ({ planning, film, onSelect }) => {
  const planningDate = new Date(planning.date);
  const dayName = planningDate.toLocaleDateString('fr-FR', { weekday: 'long' });
  const dateFormatted = planningDate.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long'
  });
  const imageUrl = getImageUrl(film?.image);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="group bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer border border-gray-700 hover:border-red-600"
      onClick={() => onSelect(planning, film)}
    >
      {/* Image du film */}
      <div className="relative h-48 overflow-hidden bg-gray-700">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={planning.film}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.nextSibling.style.display = 'flex';
            }}
          />
        ) : null}
        {/* Fallback image */}
        <div
          className="w-full h-full bg-gradient-to-br from-gray-600 to-gray-800 items-center justify-center"
          style={{ display: imageUrl ? 'none' : 'flex' }}
        >
          <Film className="text-gray-500" size={48} />
        </div>

        {/* Overlay hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
          <button className="w-full py-2 bg-red-600 hover:bg-red-700 rounded-lg text-white font-semibold transition-colors flex items-center justify-center gap-2">
            <Play size={16} className="fill-white" />
            Détails
          </button>
        </div>

        {/* Badge heure */}
        <div className="absolute top-3 right-3 bg-red-600 text-white px-3 py-1 rounded-full text-sm font-bold shadow-lg">
          {planning.heure}
        </div>
      </div>

      {/* Contenu */}
      <div className="p-4 space-y-3">
        <h3 className="text-white font-bold text-lg line-clamp-2 group-hover:text-red-500 transition-colors">
          {planning.film}
        </h3>

        <div className="flex items-center gap-2 text-sm text-gray-400">
          <Calendar size={16} className="text-red-600" />
          <span>{dayName.charAt(0).toUpperCase() + dayName.slice(1)}</span>
          <span className="text-gray-600">•</span>
          <span>{dateFormatted}</span>
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-400">
          <MapPin size={16} className="text-red-600" />
          <span className="font-semibold text-white">{planning.salle}</span>
        </div>

        {/* Réalisateur si le film est trouvé en BD */}
        {film?.realisateur && (
          <div className="pt-2 border-t border-gray-700">
            <p className="text-xs text-gray-500 mb-1">Réalisateur</p>
            <p className="text-sm text-gray-300">{film.realisateur}</p>
          </div>
        )}

        {/* Badge si film non trouvé en BD */}
        {!film && (
          <div className="pt-2 border-t border-gray-700">
            <span className="text-xs text-yellow-500 italic">Film non encore catalogué</span>
          </div>
        )}

        <button
          onClick={(e) => { e.stopPropagation(); onSelect(planning, film); }}
          className="w-full mt-3 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg text-sm font-semibold transition-colors"
        >
          Voir les détails
        </button>
      </div>
    </motion.div>
  );
};

// ============================================================
// COMPOSANT : Modal détail d'une projection
// ============================================================
const PlanningDetailModal = ({ planning, film, isOpen, onClose }) => {
  if (!isOpen || !planning) return null;

  const planningDate = new Date(planning.date);
  const dateFormatted = planningDate.toLocaleDateString('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });
  const imageUrl = getImageUrl(film?.image);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="relative w-full max-w-2xl rounded-2xl bg-gray-900 text-white overflow-hidden shadow-2xl border border-gray-800"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 p-2 bg-red-600 hover:bg-red-700 rounded-full transition-colors"
          >
            <X size={24} />
          </button>

          {/* Image */}
          <div className="relative h-80 overflow-hidden bg-gray-800">
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={planning.film}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center">
                <Film size={80} className="text-gray-600" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-transparent" />
          </div>

          {/* Contenu */}
          <div className="p-8 space-y-6">
            <h2 className="text-4xl font-black text-white">{planning.film}</h2>

            {/* Infos planning */}
            <div className="grid grid-cols-3 gap-4">
              {[
                { icon: Calendar, label: 'Date', value: dateFormatted },
                { icon: Clock, label: 'Heure', value: planning.heure },
                { icon: MapPin, label: 'Salle', value: planning.salle },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="p-4 bg-gray-800/50 rounded-lg border border-gray-700">
                  <div className="flex items-center gap-2 mb-2 text-gray-400 text-sm">
                    <Icon size={16} className="text-red-600" />
                    {label}
                  </div>
                  <p className="text-white font-bold text-sm">{value}</p>
                </div>
              ))}
            </div>

            {/* Détails film depuis la BD */}
            {film ? (
              <div className="border-t border-gray-700 pt-6 space-y-4">
                <div>
                  <h3 className="text-gray-400 text-sm font-semibold mb-2">À propos</h3>
                  <p className="text-gray-300 leading-relaxed">
                    {film.description || 'Aucune description disponible.'}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-gray-400 text-sm mb-1">Réalisateur</p>
                    <p className="text-white font-semibold">{film.realisateur || 'Non spécifié'}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm mb-1">Producteur</p>
                    <p className="text-white font-semibold">{film.producteur || 'Non spécifié'}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="border-t border-gray-700 pt-6">
                <p className="text-yellow-500 italic text-sm">
                  Les détails de ce film ne sont pas encore disponibles dans le catalogue.
                </p>
              </div>
            )}

            <div className="flex gap-4 pt-4">
              <button
                onClick={onClose}
                className="flex-1 px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-semibold transition-all"
              >
                Fermer
              </button>
              <button className="flex-1 px-6 py-3 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-lg font-semibold hover:from-red-700 hover:to-red-800 transition-all flex items-center justify-center gap-2">
                <Users size={20} />
                Réserver
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

// ============================================================
// PAGE PRINCIPALE : Films
// ============================================================
export default function Films() {
  const [films, setFilms] = useState([]);
  const [plannings, setPlannings] = useState([]);
  const [filteredPlannings, setFilteredPlannings] = useState([]);

  // Filtres
  const [selectedDay, setSelectedDay] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [selectedRoom, setSelectedRoom] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // UI states
  const [videoVisible, setVideoVisible] = useState(false);
  const [selectedPlanning, setSelectedPlanning] = useState(null);
  const [selectedFilm, setSelectedFilm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const days = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
  const times = ['15:00', '17:00', '19:00', '21:00'];

  // ✅ Charger films ET plannings depuis la BD au montage
  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      // ✅ Appels parallèles pour les films et les plannings
      const [filmsRes, planningsRes] = await Promise.all([
        axios.get(`${API_URL}/api/films`),
        axios.get(`${API_URL}/api/plannings`)
      ]);

      // ✅ Gérer les deux formats de réponse possibles (tableau direct ou objet avec clé)
      const filmsData = Array.isArray(filmsRes.data)
        ? filmsRes.data
        : filmsRes.data.films || [];

      const planningsData = Array.isArray(planningsRes.data)
        ? planningsRes.data
        : planningsRes.data.plannings || [];

      console.log(`✅ ${filmsData.length} film(s) chargé(s) depuis la BD`);
      console.log(`✅ ${planningsData.length} planning(s) chargé(s) depuis la BD`);

      setFilms(filmsData);
      setPlannings(planningsData);

    } catch (err) {
      console.error('❌ Erreur chargement données:', err);
      setError('une erreur s\'est produite. veuillez contacter le responsable du site.');
    } finally {
      setLoading(false);
    }
  };

  // ✅ Appliquer les filtres à chaque changement
  useEffect(() => {
    let filtered = [...plannings];

    if (searchTerm.trim()) {
      filtered = filtered.filter(p =>
        p.film.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedDay) {
      filtered = filtered.filter(p => {
        const dayOfWeek = new Date(p.date).getDay(); // 0=dim, 1=lun...
        const dayIndexFr = days.indexOf(selectedDay) + 1; // Lundi=1...Dimanche=7
        const adjustedDay = dayIndexFr === 7 ? 0 : dayIndexFr;
        return dayOfWeek === adjustedDay;
      });
    }

    if (selectedTime) {
      filtered = filtered.filter(p => p.heure === selectedTime);
    }

    if (selectedRoom) {
      filtered = filtered.filter(p => p.salle === selectedRoom);
    }

    setFilteredPlannings(filtered);
  }, [plannings, searchTerm, selectedDay, selectedTime, selectedRoom]);

  // ✅ Associer un planning à son film en BD par correspondance de titre (insensible à la casse)
  const getFilmDetails = (filmTitle) => {
    if (!filmTitle) return null;
    return films.find(
      f => f.titre?.toLowerCase().trim() === filmTitle?.toLowerCase().trim()
    ) || null;
  };

  // ✅ Extraire les salles uniques depuis les plannings
  const getRoomsFromPlannings = () => {
    return [...new Set(plannings.map(p => p.salle).filter(Boolean))];
  };

  const handlePlanningSelect = (planning, film) => {
    setSelectedPlanning(planning);
    setSelectedFilm(film);
  };

  const resetFilters = () => {
    setSelectedDay('');
    setSelectedTime('');
    setSelectedRoom('');
    setSearchTerm('');
  };

  const hasActiveFilters = selectedDay || selectedTime || selectedRoom || searchTerm;

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <main className="container mx-auto px-4 py-8">

        {/* ── Hero Section ── */}
        <section className="mb-16">
          <div className="relative h-96 rounded-2xl overflow-hidden group">
            {videoVisible ? (
              <video src={technoVidéo} className="w-full h-full object-cover" controls autoPlay>
                Votre navigateur ne prend pas en charge la balise vidéo.
              </video>
            ) : (
              <img src={techno} alt="Réunion Interstellaire" className="w-full h-full object-cover" />
            )}
            <div className="absolute inset-0 bg-black/60 flex flex-col justify-end p-8">
              <h1 className="text-5xl font-black mb-4">Réunion Interstellaire</h1>
              <p className="text-lg mb-6 max-w-2xl text-gray-200">
                Notre temps sur Terre touche à sa fin. Une équipe mystérieuse entreprend la mission
                la plus importante de l'histoire de l'humanité.
              </p>
              <button
                className="w-80 bg-red-600 hover:bg-red-700 text-white py-3 px-6 rounded-full flex items-center justify-center transition duration-300 transform hover:scale-105 shadow-lg"
                onClick={() => setVideoVisible(!videoVisible)}
              >
                <Play className="mr-2 h-5 w-5" />
                {videoVisible ? 'Masquer' : 'Regarder'} la bande-annonce
              </button>
            </div>
          </div>
        </section>

        {/* ── Section Filtres ── */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-3xl font-black flex items-center gap-3">
              <Film size={32} className="text-red-600" />
              Toutes les Projections
            </h2>
            {/* Compteur et bouton refresh */}
            <div className="flex items-center gap-4">
              <span className="text-gray-400 text-sm">
                {!loading && (
                  <>
                    <span className="text-red-500 font-bold">{films.length}</span> film(s) •{' '}
                    <span className="text-red-500 font-bold">{plannings.length}</span> projection(s)
                  </>
                )}
              </span>
              <button
                onClick={fetchData}
                disabled={loading}
                className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors disabled:opacity-50"
                title="Rafraîchir"
              >
                <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
              </button>
            </div>
          </div>

          {/* Barre de recherche */}
          <div className="relative mb-6">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
            <input
              type="text"
              placeholder="Rechercher un film..."
              className="w-full bg-gray-800 text-white pl-12 pr-4 py-3 rounded-lg border border-gray-700 focus:border-red-600 focus:outline-none transition-colors"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Filtres */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-400 mb-2">
                <Calendar size={16} className="inline mr-1" /> Jour
              </label>
              <select
                className="w-full bg-gray-800 text-white px-4 py-3 rounded-lg border border-gray-700 focus:border-red-600 focus:outline-none"
                value={selectedDay}
                onChange={(e) => setSelectedDay(e.target.value)}
              >
                <option value="">Tous les jours</option>
                {days.map(day => <option key={day} value={day}>{day}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-400 mb-2">
                <Clock size={16} className="inline mr-1" /> Heure
              </label>
              <select
                className="w-full bg-gray-800 text-white px-4 py-3 rounded-lg border border-gray-700 focus:border-red-600 focus:outline-none"
                value={selectedTime}
                onChange={(e) => setSelectedTime(e.target.value)}
              >
                <option value="">Toutes les heures</option>
                {times.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-400 mb-2">
                <MapPin size={16} className="inline mr-1" /> Salle
              </label>
              <select
                className="w-full bg-gray-800 text-white px-4 py-3 rounded-lg border border-gray-700 focus:border-red-600 focus:outline-none"
                value={selectedRoom}
                onChange={(e) => setSelectedRoom(e.target.value)}
              >
                <option value="">Toutes les salles</option>
                {/* ✅ Salles dynamiques depuis les plannings en BD */}
                {getRoomsFromPlannings().map(room => (
                  <option key={room} value={room}>{room}</option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <button
                onClick={resetFilters}
                className={`w-full px-4 py-3 rounded-lg border transition-colors flex items-center justify-center gap-2 ${
                  hasActiveFilters
                    ? 'bg-red-600 hover:bg-red-700 border-red-600 text-white'
                    : 'bg-gray-800 hover:bg-gray-700 border-gray-700 text-white'
                }`}
              >
                <X size={16} />
                {hasActiveFilters ? 'Effacer les filtres' : 'Réinitialiser'}
              </button>
            </div>
          </div>

          {/* Nombre de résultats */}
          <div className="mt-4 text-sm text-gray-400">
            {!loading && (
              <span>
                {filteredPlannings.length} projection(s) affichée(s)
                {hasActiveFilters && (
                  <span className="ml-2 text-red-400">(filtres actifs)</span>
                )}
              </span>
            )}
          </div>
        </section>

        {/* ── Erreur ── */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-12 p-4 bg-red-900/50 border border-red-600 rounded-lg text-red-200 flex items-center gap-3"
          >
            <AlertCircle size={20} />
            {error}
            <button
              onClick={fetchData}
              className="ml-auto text-red-400 hover:text-red-300 font-semibold underline flex items-center gap-1"
            >
              <RefreshCw size={14} /> Réessayer
            </button>
          </motion.div>
        )}

        {/* ── Chargement ── */}
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-20"
          >
            <Loader size={64} className="text-red-600 animate-spin mb-4" />
            <p className="text-gray-400">Chargement depuis la base de données...</p>
          </motion.div>
        )}

        {/* ── Aucune projection ── */}
        {!loading && !error && filteredPlannings.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <Film size={80} className="mx-auto text-gray-600 mb-4" />
            <p className="text-2xl text-gray-400 mb-2">
              {plannings.length === 0
                ? 'Aucune projection programmée pour le moment'
                : 'Aucune projection ne correspond à vos filtres'}
            </p>
            <p className="text-gray-500 mb-6">
              {plannings.length === 0
                ? 'Le responsable de production n\'a pas encore ajouté de plannings.'
                : 'Essayez de modifier ou réinitialiser vos critères de recherche.'}
            </p>
            {hasActiveFilters && (
              <button
                onClick={resetFilters}
                className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-colors"
              >
                Réinitialiser les filtres
              </button>
            )}
          </motion.div>
        )}

        {/* ── Grille des projections ── */}
        {!loading && filteredPlannings.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-12"
          >
            <AnimatePresence mode="popLayout">
              {filteredPlannings.map((planning) => (
                <PlanningFilmCard
                  key={planning._id}
                  planning={planning}
                  // ✅ Associer les données du film depuis la BD par titre
                  film={getFilmDetails(planning.film)}
                  onSelect={handlePlanningSelect}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}

      </main>

      {/* ── Modal détail ── */}
      <PlanningDetailModal
        planning={selectedPlanning}
        film={selectedFilm}
        isOpen={!!selectedPlanning}
        onClose={() => {
          setSelectedPlanning(null);
          setSelectedFilm(null);
        }}
      />

      <Footer />
    </div>
  );
}