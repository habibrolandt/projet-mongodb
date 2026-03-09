import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Film, Play, X, Star, Calendar, Users } from 'lucide-react';
import axios from 'axios';

// Composant MovieCard réutilisable
const MovieCard = ({ movie, onWatch, isLoading }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -20 }}
    transition={{ duration: 0.3 }}
    className="group relative flex-shrink-0 w-64 cursor-pointer overflow-hidden rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300"
    onClick={() => onWatch(movie)}
  >
    {isLoading && (
      <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-10">
        <div className="animate-spin">
          <Film className="text-white" size={32} />
        </div>
      </div>
    )}

    {/* Image */}
    <div className="relative h-96 overflow-hidden bg-gray-800">
      {movie.image ? (
        <img
          src={movie.image.startsWith('http') ? movie.image : `http://localhost:5001/${movie.image}`}
          alt={movie.titre}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
          onError={(e) => {
            e.target.src = 'https://via.placeholder.com/300x400?text=Film';
          }}
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center">
          <Film className="text-gray-500" size={64} />
        </div>
      )}

      {/* Overlay au hover */}
      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center gap-4 p-4">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onWatch(movie);
          }}
          className="p-3 bg-red-600 hover:bg-red-700 rounded-full transition-all transform hover:scale-110"
        >
          <Play size={32} className="text-white fill-white" />
        </button>
        <p className="text-white text-center text-sm font-semibold">Voir les détails</p>
      </div>

      {/* Réalisateur badge */}
      <div className="absolute top-3 right-3 bg-red-600 text-white px-3 py-1 rounded-full text-xs font-semibold">
        {movie.realisateur?.substring(0, 3).toUpperCase()}
      </div>
    </div>

    {/* Info */}
    <div className="bg-gray-800 p-4">
      <h3 className="text-white font-bold text-sm truncate group-hover:text-red-500 transition-colors">
        {movie.titre}
      </h3>
      <p className="text-gray-400 text-xs mt-1 truncate">
        {movie.realisateur || 'Réalisateur'}
      </p>
      <p className="text-gray-500 text-xs mt-2 line-clamp-2">
        {movie.description || 'Film documentaire'}
      </p>
      <div className="mt-3 flex items-center gap-2 text-xs text-gray-400">
        <Star size={14} className="text-yellow-400" />
        <span>Film Premium</span>
      </div>
    </div>
  </motion.div>
);

// Modal Film Details
const FilmModal = ({ film, isOpen, onClose, onNavigate }) => {
  if (!isOpen || !film) return null;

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
          className="relative w-full max-w-2xl rounded-2xl bg-gray-900 text-white overflow-hidden shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 p-2 bg-red-600 hover:bg-red-700 rounded-full transition-colors"
          >
            <X size={24} />
          </button>

          {/* Image */}
          <div className="relative h-80 overflow-hidden bg-gray-800">
            {film.image ? (
              <img
                src={film.image.startsWith('http') ? film.image : `http://localhost:5001/${film.image}`}
                alt={film.titre}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.src = 'https://via.placeholder.com/400x300?text=Film';
                }}
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center">
                <Film size={80} className="text-gray-600" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-transparent"></div>
          </div>

          {/* Content */}
          <div className="p-8 space-y-6">
            {/* Title */}
            <div>
              <h2 className="text-4xl font-black mb-2 text-white">{film.titre}</h2>
              <div className="flex items-center gap-4 text-sm text-gray-400">
                <span>👤 {film.realisateur}</span>
                <span>🎬 {film.producteur}</span>
              </div>
            </div>

            {/* Description */}
            <div className="border-l-4 border-red-600 pl-4">
              <p className="text-gray-300 text-lg leading-relaxed">
                {film.description || 'Un documentaire captivant sur la Tunisie.'}
              </p>
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-2 gap-4 bg-gray-800/50 rounded-lg p-4">
              <div>
                <p className="text-sm text-gray-400">Réalisateur</p>
                <p className="text-white font-semibold">{film.realisateur}</p>
              </div>
              <div>
                <p className="text-sm text-gray-400">Producteur</p>
                <p className="text-white font-semibold">{film.producteur}</p>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex gap-4 pt-4">
              <button
                onClick={() => {
                  onClose();
                  onNavigate('/planning');
                }}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-lg font-semibold hover:from-red-700 hover:to-red-800 transition-all duration-300 flex items-center justify-center gap-2 group"
              >
                <Calendar size={20} />
                Consulter Planning
              </button>
              <button
                onClick={onClose}
                className="flex-1 px-6 py-3 border-2 border-gray-600 text-white rounded-lg font-semibold hover:border-gray-500 transition-all duration-300"
              >
                Fermer
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default function NosFilms() {
  const navigate = useNavigate();
  const [films, setFilms] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const [isScrolling, setIsScrolling] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const carouselRef = useRef(null);

  // Récupérer les films depuis l'API
  useEffect(() => {
    fetchFilms();
    // Rafraîchir toutes les 30 secondes pour voir les nouveaux films
    const interval = setInterval(fetchFilms, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchFilms = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:5001/api/films');
      
      // Vérifier la structure de la réponse
      const filmsData = Array.isArray(response.data) 
        ? response.data 
        : response.data.films || [];
      
      setFilms(filmsData);
      setError(null);
    } catch (err) {
      console.error('Erreur lors du chargement des films:', err);
      setError('Impossible de charger les films');
      setFilms([]);
    } finally {
      setLoading(false);
    }
  };

  // Carousel auto-scroll
  useEffect(() => {
    const carousel = carouselRef.current;
    if (!carousel || !isScrolling || showAll) return;

    let scrollInterval;

    const startScroll = () => {
      scrollInterval = setInterval(() => {
        if (carousel) {
          if (carousel.scrollLeft >= carousel.scrollWidth - carousel.clientWidth - 10) {
            carousel.scrollLeft = 0;
          } else {
            carousel.scrollLeft += 2;
          }
        }
      }, 50);
    };

    startScroll();

    const handleMouseEnter = () => {
      setIsScrolling(false);
      clearInterval(scrollInterval);
    };

    const handleMouseLeave = () => {
      setIsScrolling(true);
    };

    carousel.addEventListener('mouseenter', handleMouseEnter);
    carousel.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      clearInterval(scrollInterval);
      carousel.removeEventListener('mouseenter', handleMouseEnter);
      carousel.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [isScrolling, showAll]);

  const handleToggleView = () => {
    setShowAll(!showAll);
    setIsScrolling(!showAll);
  };

  return (
    <section className="py-20 bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 text-white overflow-hidden">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-red-600 rounded-lg">
              <Film size={32} className="text-white" />
            </div>
            <h2 className="text-5xl font-black">Nos Films</h2>
          </div>
          <p className="text-xl text-gray-300 max-w-2xl">
            Découvrez notre collection de documentaires captivants sur la Tunisie, mise à jour en temps réel.
          </p>
        </div>

        {/* Error State */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 p-4 bg-red-900/50 border border-red-600 rounded-lg text-red-200 flex items-center gap-3"
          >
            <div className="w-2 h-2 bg-red-500 rounded-full"></div>
            {error}
            <button
              onClick={fetchFilms}
              className="ml-auto text-red-400 hover:text-red-300 font-semibold underline"
            >
              Réessayer
            </button>
          </motion.div>
        )}

        {/* Loading State */}
        {loading && films.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
              className="mb-4"
            >
              <Film size={64} className="text-red-600" />
            </motion.div>
            <p className="text-gray-400 text-lg">Chargement des films...</p>
          </div>
        )}

        {/* Empty State */}
        {!loading && films.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <Film size={80} className="mx-auto text-gray-600 mb-4" />
            <p className="text-2xl text-gray-400 mb-4">Aucun film disponible pour le moment</p>
            <p className="text-gray-500 max-w-md mx-auto">
              Les films seront disponibles dès que le responsable de l'inspection en aura ajoutés.
            </p>
            <button
              onClick={fetchFilms}
              className="mt-8 px-6 py-3 bg-red-600 hover:bg-red-700 rounded-lg font-semibold transition-colors"
            >
              Rafraîchir
            </button>
          </motion.div>
        )}

        {/* Carousel View */}
        {!showAll && films.length > 0 && (
          <div className="mb-12">
            <div
              ref={carouselRef}
              className="flex gap-6 overflow-x-hidden pb-4 scroll-smooth"
              style={{ scrollBehavior: 'smooth' }}
            >
              <AnimatePresence mode="popLayout">
                {films.map((film) => (
                  <MovieCard
                    key={film._id || film.id}
                    movie={film}
                    onWatch={setSelectedMovie}
                    isLoading={loading}
                  />
                ))}
              </AnimatePresence>
            </div>

            {/* Gradient Fade */}
            <div className="pointer-events-none absolute right-0 top-0 h-full w-32 bg-gradient-to-l from-gray-900"></div>
          </div>
        )}

        {/* Grid View */}
        {showAll && films.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mb-12"
          >
            <AnimatePresence mode="popLayout">
              {films.map((film) => (
                <MovieCard
                  key={film._id || film.id}
                  movie={film}
                  onWatch={setSelectedMovie}
                  isLoading={loading}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Toggle Button */}
        {films.length > 0 && (
          <div className="flex justify-center">
            <motion.button
              onClick={handleToggleView}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-8 py-3 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-full font-bold text-lg hover:from-red-700 hover:to-red-800 transition-all duration-300 shadow-lg hover:shadow-xl hover:shadow-red-600/50"
            >
              {showAll ? '← Moins de films' : 'Voir tous les films →'}
            </motion.button>
          </div>
        )}

        {/* Film Counter */}
        {films.length > 0 && (
          <div className="mt-8 text-center text-gray-400">
            <p className="text-sm">
              Total: <span className="text-red-500 font-bold">{films.length}</span> film(s)
            </p>
          </div>
        )}
      </div>

      {/* Film Details Modal */}
      <FilmModal
        film={selectedMovie}
        isOpen={!!selectedMovie}
        onClose={() => setSelectedMovie(null)}
        onNavigate={navigate}
      />
    </section>
  );
}