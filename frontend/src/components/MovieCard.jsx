import React from 'react';
import { Film, Play, Star } from 'lucide-react';

const API_URL = 'http://localhost:5001';

export default function MovieCard({ movie, onWatch }) {
  // ✅ Construire l'URL de l'image correctement
  const getImageUrl = (image) => {
    if (!image) return null;
    if (image.startsWith('http')) return image;
    // Supprimer le slash en début si présent pour éviter les doubles slashes
    const cleanPath = image.startsWith('/') ? image.slice(1) : image;
    return `${API_URL}/${cleanPath}`;
  };

  const imageUrl = getImageUrl(movie.image);

  return (
    <div className="group flex-shrink-0 w-64 m-2 bg-gray-800 rounded-xl shadow-lg overflow-hidden cursor-pointer hover:shadow-2xl hover:scale-105 transition-all duration-300 border border-gray-700 hover:border-red-600"
      onClick={() => onWatch(movie)}
    >
      {/* Image */}
      <div className="relative h-80 overflow-hidden bg-gray-700">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={movie.titre}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.nextSibling.style.display = 'flex';
            }}
          />
        ) : null}

        {/* Fallback si pas d'image */}
        <div
          className="w-full h-full bg-gradient-to-br from-gray-600 to-gray-900 items-center justify-center"
          style={{ display: imageUrl ? 'none' : 'flex' }}
        >
          <Film className="text-gray-500" size={64} />
        </div>

        {/* Overlay au hover */}
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onWatch(movie);
            }}
            className="p-4 bg-red-600 hover:bg-red-700 rounded-full transition-all transform hover:scale-110 shadow-lg"
          >
            <Play size={28} className="text-white fill-white" />
          </button>
        </div>

        {/* Badge réalisateur */}
        {movie.realisateur && (
          <div className="absolute top-3 right-3 bg-red-600 text-white px-2 py-1 rounded-full text-xs font-bold shadow">
            {movie.realisateur.substring(0, 4).toUpperCase()}
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-4">
        <h3 className="text-white font-bold text-base truncate group-hover:text-red-400 transition-colors mb-1">
          {/* ✅ Utiliser movie.titre (pas movie.title) */}
          {movie.titre}
        </h3>
        <p className="text-gray-400 text-xs mb-2 truncate">
          🎬 {movie.realisateur || 'Réalisateur inconnu'}
        </p>
        <p className="text-gray-500 text-xs line-clamp-2 mb-3">
          {movie.description || 'Aucune description disponible'}
        </p>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1 text-xs text-yellow-400">
            <Star size={12} className="fill-yellow-400" />
            <span>Premium</span>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onWatch(movie);
            }}
            className="bg-red-600 hover:bg-red-700 text-white py-1 px-3 rounded-full text-xs font-semibold transition-colors"
          >
            Informations
          </button>
        </div>
      </div>
    </div>
  );
}