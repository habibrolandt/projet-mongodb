import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Home, LogOut, BarChart2, Calendar, Users, Film, Clock, Edit, Trash2,
  Plus, ChevronRight, TrendingUp, AlertCircle, Check, X, RefreshCw
} from 'lucide-react';
import axios from 'axios';
import Prod from '../../src/assets/Ressources/Prod.jpg';

// ✅ Port corrigé : 5001 (même serveur que le reste)
const API_URL = 'http://localhost:5001';

const salles = ["Salle 1", "Salle 2", "Salle 3", "Salle 4", "Salle 5"];

// ============================================================
// StatCard
// ============================================================
const StatCard = ({ icon: Icon, title, value, trend, color }) => (
  <div className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br ${color} p-6 shadow-lg hover:shadow-2xl transition-all duration-300`}>
    <div className="flex items-center justify-between mb-4">
      <h3 className="text-sm font-medium text-white/80">{title}</h3>
      <div className="p-3 bg-white/20 rounded-lg group-hover:bg-white/30 transition-colors">
        <Icon className="text-white" size={20} />
      </div>
    </div>
    <div className="flex items-baseline gap-2">
      <p className="text-3xl font-bold text-white">{value ?? '—'}</p>
      {trend && (
        <div className="flex items-center gap-1 text-white/80 text-sm">
          <TrendingUp size={16} />
          {trend}
        </div>
      )}
    </div>
  </div>
);

// ============================================================
// Modal générique
// ============================================================
const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="relative w-full max-w-lg rounded-3xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-100 px-8 py-6">
          <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <X size={20} />
          </button>
        </div>
        <div className="p-8">{children}</div>
      </div>
    </div>
  );
};

// ============================================================
// Ligne tableau planning
// ============================================================
const PlanningRow = ({ planning, onEdit, onDelete }) => (
  <tr className="border-b border-gray-200 hover:bg-orange-50/50 transition-colors">
    <td className="px-6 py-4">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-orange-100 rounded-lg">
          <Film size={16} className="text-orange-600" />
        </div>
        <span className="font-medium text-gray-900">{planning.film}</span>
      </div>
    </td>
    <td className="px-6 py-4 text-gray-600">{planning.salle}</td>
    <td className="px-6 py-4">
      <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
        {new Date(planning.date).toLocaleDateString('fr-FR')}
      </span>
    </td>
    <td className="px-6 py-4">
      <div className="flex items-center gap-1 text-gray-900 font-medium">
        <Clock size={16} className="text-gray-400" />
        {planning.heure}
      </div>
    </td>
    <td className="px-6 py-4">
      <div className="flex items-center gap-2">
        <button
          onClick={() => onEdit(planning)}
          className="p-2 text-orange-600 hover:bg-orange-100 rounded-lg transition-colors"
          title="Modifier"
        >
          <Edit size={18} />
        </button>
        <button
          onClick={() => onDelete(planning._id)}
          className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
          title="Supprimer"
        >
          <Trash2 size={18} />
        </button>
      </div>
    </td>
  </tr>
);

// ============================================================
// Dashboard Production
// ============================================================
export default function DashboardProduction({ user, onLogout }) {
  const navigate = useNavigate();
  const [menuActif, setMenuActif] = useState('statistiques');

  // ✅ Films chargés depuis la BD
  const [filmsDisponibles, setFilmsDisponibles] = useState([]);
  const [plannings, setPlannings] = useState([]);
  const [stats, setStats] = useState({
    totalPlannings: 0,
    planningsAujourdhui: 0,
    spectateursAujourdhui: 0,
    filmLePlusPopulaire: '',
  });

  const [formulairePlanning, setFormulairePlanning] = useState({
    _id: null, film: '', salle: '', date: '', heure: '',
  });
  const [modeEdition, setModeEdition] = useState(false);
  const [chargement, setChargement] = useState(false);
  const [chargementFilms, setChargementFilms] = useState(false);
  const [erreur, setErreur] = useState(null);
  const [notification, setNotification] = useState(null);

  // ── Au montage : charger films, plannings, stats ──
  useEffect(() => {
    recupererFilms();
    recupererPlannings();
    recupererStats();
    const intervalle = setInterval(recupererStats, 60000);
    return () => clearInterval(intervalle);
  }, []);

  // ============================================================
  // Récupérer les films depuis la BD (pour le select du formulaire)
  // ============================================================
  const recupererFilms = async () => {
    setChargementFilms(true);
    try {
      const reponse = await axios.get(`${API_URL}/api/films`);
      const data = Array.isArray(reponse.data)
        ? reponse.data
        : reponse.data.films || [];
      setFilmsDisponibles(data);
      console.log(`✅ ${data.length} film(s) chargé(s) depuis la BD`);
    } catch (err) {
      console.error('Erreur chargement films:', err);
      showNotification('Impossible de charger la liste des films', 'error');
    } finally {
      setChargementFilms(false);
    }
  };

  // ============================================================
  // Récupérer les plannings
  // ============================================================
  const recupererPlannings = async () => {
    setChargement(true);
    setErreur(null);
    try {
      const reponse = await axios.get(`${API_URL}/api/plannings`);
      const data = Array.isArray(reponse.data)
        ? reponse.data
        : reponse.data.plannings || [];
      setPlannings(data);
    } catch (err) {
      console.error('Erreur plannings:', err);
      setErreur('Impossible de récupérer les plannings');
      showNotification('Erreur lors du chargement des plannings', 'error');
    } finally {
      setChargement(false);
    }
  };

  // ============================================================
  // Récupérer les stats
  // ============================================================
  const recupererStats = async () => {
    try {
      const reponse = await axios.get(`${API_URL}/api/stats`);
      setStats(reponse.data);
    } catch (err) {
      // Stats non critiques, pas d'alerte
      console.error('Erreur stats:', err);
    }
  };

  // ============================================================
  // Notification toast
  // ============================================================
  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3500);
  };

  // ============================================================
  // Formulaire planning
  // ============================================================
  const gererChangementPlanning = (e) => {
    setFormulairePlanning({ ...formulairePlanning, [e.target.name]: e.target.value });
  };

  const gererSoumissionPlanning = async (e) => {
    e.preventDefault();
    setChargement(true);
    try {
      const token = localStorage.getItem('token');
      const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};

      const donnees = {
        film: formulairePlanning.film,
        salle: formulairePlanning.salle,
        date: new Date(formulairePlanning.date).toISOString(),
        heure: formulairePlanning.heure,
      };

      if (modeEdition && formulairePlanning._id) {
        await axios.put(`${API_URL}/api/plannings/${formulairePlanning._id}`, donnees, config);
        showNotification('Planning modifié avec succès !', 'success');
      } else {
        await axios.post(`${API_URL}/api/plannings`, donnees, config);
        showNotification('Planning créé avec succès !', 'success');
      }

      // Réinitialiser le formulaire
      setFormulairePlanning({ _id: null, film: '', salle: '', date: '', heure: '' });
      setModeEdition(false);
      recupererPlannings();
      recupererStats();

    } catch (err) {
      console.error('Erreur soumission planning:', err);
      showNotification(
        err.response?.data?.message || 'Erreur lors de l\'opération',
        'error'
      );
    } finally {
      setChargement(false);
    }
  };

  const gererEdition = (planning) => {
    setFormulairePlanning({
      _id: planning._id,
      film: planning.film,
      salle: planning.salle,
      date: new Date(planning.date).toISOString().split('T')[0],
      heure: planning.heure,
    });
    setModeEdition(true);
    setMenuActif('etablirPlanning');
  };

  const gererSuppression = async (id) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce planning ?')) return;
    setChargement(true);
    try {
      const token = localStorage.getItem('token');
      const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
      await axios.delete(`${API_URL}/api/plannings/${id}`, config);
      showNotification('Planning supprimé avec succès !', 'success');
      recupererPlannings();
      recupererStats();
    } catch (err) {
      console.error('Erreur suppression:', err);
      showNotification('Erreur lors de la suppression', 'error');
    } finally {
      setChargement(false);
    }
  };

  const annulerEdition = () => {
    setFormulairePlanning({ _id: null, film: '', salle: '', date: '', heure: '' });
    setModeEdition(false);
  };

  // ✅ Films non encore planifiés (pour éviter les doublons dans le select)
  const obtenirFilmsNonPlanifies = () => {
    const titresPlanifies = plannings.map(p => p.film?.toLowerCase().trim());
    return filmsDisponibles.filter(
      f => !titresPlanifies.includes(f.titre?.toLowerCase().trim())
    );
  };

  // ============================================================
  // Rendu du contenu selon le menu actif
  // ============================================================
  const rendreContenu = () => {
    switch (menuActif) {

      // ── Statistiques ──
      case 'statistiques':
        return (
          <div>
            <div className="flex items-center justify-between mb-8">
              <h1 className="text-3xl font-bold text-gray-900">Tableau de bord</h1>
              <button
                onClick={() => { recupererPlannings(); recupererStats(); recupererFilms(); }}
                className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors text-sm"
              >
                <RefreshCw size={16} className={chargement ? 'animate-spin' : ''} />
                Actualiser
              </button>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              <StatCard
                icon={Calendar}
                title="Plannings totaux"
                value={stats.totalPlannings || plannings.length}
                trend="+12%"
                color="from-orange-500 to-orange-600"
              />
              <StatCard
                icon={Clock}
                title="Aujourd'hui"
                value={stats.planningsAujourdhui ?? 0}
                trend="+5%"
                color="from-blue-500 to-blue-600"
              />
              <StatCard
                icon={Users}
                title="Spectateurs"
                value={stats.spectateursAujourdhui ?? 0}
                color="from-purple-500 to-purple-600"
              />
              <StatCard
                icon={Film}
                title="Films catalogués"
                value={filmsDisponibles.length}
                color="from-pink-500 to-pink-600"
              />
            </div>

            {/* Aperçu rapide des derniers plannings */}
            {plannings.length > 0 && (
              <div className="mt-8 bg-white rounded-2xl shadow-lg overflow-hidden">
                <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                  <h2 className="text-xl font-bold text-gray-900">Dernières projections</h2>
                  <button
                    onClick={() => setMenuActif('etablirPlanning')}
                    className="text-orange-600 hover:text-orange-700 text-sm font-semibold"
                  >
                    Voir tout →
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        {['Film', 'Salle', 'Date', 'Heure'].map(h => (
                          <th key={h} className="px-6 py-3 text-left text-sm font-semibold text-gray-700">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {plannings.slice(0, 5).map(p => (
                        <tr key={p._id} className="border-b border-gray-100 hover:bg-orange-50/30">
                          <td className="px-6 py-3 font-medium text-gray-900">{p.film}</td>
                          <td className="px-6 py-3 text-gray-600">{p.salle}</td>
                          <td className="px-6 py-3 text-gray-600">
                            {new Date(p.date).toLocaleDateString('fr-FR')}
                          </td>
                          <td className="px-6 py-3 text-gray-600">{p.heure}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        );

      // ── Établir / gérer les plannings ──
      case 'etablirPlanning':
        return (
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-8">
              {modeEdition ? '✏️ Modifier un planning' : '📅 Établir un planning'}
            </h1>

            <div className="grid lg:grid-cols-3 gap-8">

              {/* ── Formulaire ── */}
              <div className="lg:col-span-1">
                <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-8">
                  <h2 className="text-xl font-bold text-gray-900 mb-6">
                    {modeEdition ? 'Modifier le planning' : 'Nouveau planning'}
                  </h2>

                  <form onSubmit={gererSoumissionPlanning} className="space-y-5">

                    {/* Select film — ✅ dynamique depuis la BD */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Film
                        {chargementFilms && (
                          <span className="ml-2 text-xs text-orange-500 font-normal">
                            (chargement...)
                          </span>
                        )}
                      </label>
                      <select
                        name="film"
                        value={formulairePlanning.film}
                        onChange={gererChangementPlanning}
                        className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-100 transition-all outline-none"
                        required
                        disabled={chargementFilms}
                      >
                        <option value="">
                          {chargementFilms
                            ? 'Chargement des films...'
                            : filmsDisponibles.length === 0
                              ? 'Aucun film disponible'
                              : 'Sélectionnez un film'}
                        </option>
                        {/* ✅ En mode édition : tous les films ; sinon : films non encore planifiés */}
                        {(modeEdition ? filmsDisponibles : obtenirFilmsNonPlanifies()).map((film) => (
                          <option key={film._id} value={film.titre}>
                            {film.titre}
                          </option>
                        ))}
                      </select>

                      {/* Message si aucun film en BD */}
                      {!chargementFilms && filmsDisponibles.length === 0 && (
                        <p className="mt-1 text-xs text-red-500">
                          Aucun film dans le catalogue. Le responsable inspection doit en ajouter.
                        </p>
                      )}

                      {/* Message si tous les films sont déjà planifiés */}
                      {!modeEdition && !chargementFilms && filmsDisponibles.length > 0 && obtenirFilmsNonPlanifies().length === 0 && (
                        <p className="mt-1 text-xs text-orange-500">
                          Tous les films sont déjà planifiés.
                        </p>
                      )}
                    </div>

                    {/* Select salle */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Salle</label>
                      <select
                        name="salle"
                        value={formulairePlanning.salle}
                        onChange={gererChangementPlanning}
                        className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-100 transition-all outline-none"
                        required
                      >
                        <option value="">Sélectionnez une salle</option>
                        {salles.map(s => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>

                    {/* Date */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Date</label>
                      <input
                        type="date"
                        name="date"
                        value={formulairePlanning.date}
                        onChange={gererChangementPlanning}
                        min={new Date().toISOString().split('T')[0]}
                        className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-100 transition-all outline-none"
                        required
                      />
                    </div>

                    {/* Heure */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Heure</label>
                      <input
                        type="time"
                        name="heure"
                        value={formulairePlanning.heure}
                        onChange={gererChangementPlanning}
                        className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-100 transition-all outline-none"
                        required
                      />
                    </div>

                    {/* Boutons */}
                    <div className="flex gap-3 pt-4">
                      <button
                        type="submit"
                        disabled={chargement}
                        className="flex-1 px-6 py-3 bg-gradient-to-r from-orange-600 to-orange-700 text-white rounded-lg font-semibold hover:from-orange-700 hover:to-orange-800 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                      >
                        {chargement ? (
                          <><RefreshCw size={16} className="animate-spin" /> En cours...</>
                        ) : modeEdition ? (
                          <><Edit size={16} /> Mettre à jour</>
                        ) : (
                          <><Plus size={16} /> Créer</>
                        )}
                      </button>
                      {modeEdition && (
                        <button
                          type="button"
                          onClick={annulerEdition}
                          className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-all"
                        >
                          Annuler
                        </button>
                      )}
                    </div>
                  </form>
                </div>
              </div>

              {/* ── Liste des plannings ── */}
              <div className="lg:col-span-2">
                <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                  <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                    <div>
                      <h2 className="text-xl font-bold text-gray-900">Plannings enregistrés</h2>
                      <p className="text-gray-500 text-sm mt-1">{plannings.length} planning(s) en BD</p>
                    </div>
                    <button
                      onClick={recupererPlannings}
                      className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                      title="Actualiser"
                    >
                      <RefreshCw size={16} className={chargement ? 'animate-spin' : ''} />
                    </button>
                  </div>

                  {erreur && (
                    <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm flex items-center gap-2">
                      <AlertCircle size={16} />
                      {erreur}
                    </div>
                  )}

                  {chargement && plannings.length === 0 ? (
                    <div className="p-12 text-center">
                      <RefreshCw size={32} className="animate-spin mx-auto text-orange-400 mb-3" />
                      <p className="text-gray-500">Chargement des plannings...</p>
                    </div>
                  ) : plannings.length === 0 ? (
                    <div className="p-12 text-center">
                      <Calendar size={48} className="mx-auto text-gray-300 mb-4" />
                      <p className="text-gray-500">Aucun planning enregistré</p>
                      <p className="text-gray-400 text-sm mt-2">Créez votre premier planning ci-contre</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-200">
                          <tr>
                            {['Film', 'Salle', 'Date', 'Heure', 'Actions'].map(h => (
                              <th key={h} className="px-6 py-4 text-left text-sm font-semibold text-gray-700">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {plannings.map(planning => (
                            <PlanningRow
                              key={planning._id}
                              planning={planning}
                              onEdit={gererEdition}
                              onDelete={gererSuppression}
                            />
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  // ============================================================
  // Rendu principal
  // ============================================================
  return (
    <div className="flex h-screen bg-gray-50">

      {/* ── Sidebar ── */}
      <div className="fixed left-0 top-0 h-screen w-72 bg-gradient-to-b from-orange-600 to-orange-700 text-white shadow-xl overflow-y-auto">
        <div className="p-8">
          <div className="mb-8">
            <div className="h-12 w-12 bg-white/20 rounded-xl flex items-center justify-center mb-4">
              <Calendar size={24} className="text-white" />
            </div>
            <h2 className="text-xl font-bold">PRODUCTION</h2>
            <p className="text-orange-100 text-sm">Gestion Plannings</p>
          </div>

          <div className="mb-8 pb-8 border-b border-orange-500/50">
            <img
              src={user.photo || Prod}
              alt={user.name}
              className="w-16 h-16 rounded-xl mb-4 object-cover border-4 border-white/20"
              onError={(e) => { e.target.style.display = 'none'; }}
            />
            <h3 className="font-semibold text-lg">{user.name}</h3>
            <p className="text-orange-100 text-sm">Responsable Production</p>
          </div>

          <nav className="space-y-2">
            {[
              { id: 'statistiques', label: 'Statistiques', icon: BarChart2 },
              { id: 'etablirPlanning', label: 'Plannings', icon: Calendar },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setMenuActif(id)}
                className={`w-full text-left px-4 py-3 rounded-lg transition-all duration-200 flex items-center gap-3 ${
                  menuActif === id ? 'bg-white/20 text-white' : 'text-orange-100 hover:bg-white/10'
                }`}
              >
                <Icon size={20} />
                <span className="font-medium">{label}</span>
                {menuActif === id && <ChevronRight size={16} className="ml-auto" />}
              </button>
            ))}
          </nav>

          <div className="mt-auto pt-8 border-t border-orange-500/50 space-y-2">
            <button
              onClick={() => navigate('/')}
              className="w-full text-left px-4 py-3 rounded-lg text-orange-100 hover:bg-white/10 transition-all flex items-center gap-3"
            >
              <Home size={20} />
              Accueil
            </button>
            <button
              onClick={onLogout}
              className="w-full text-left px-4 py-3 rounded-lg text-orange-100 hover:bg-white/10 transition-all flex items-center gap-3"
            >
              <LogOut size={20} />
              Déconnexion
            </button>
          </div>
        </div>
      </div>

      {/* ── Contenu principal ── */}
      <div className="flex-1 ml-72 flex flex-col overflow-hidden">
        <div className="bg-white border-b border-gray-200 px-8 py-6">
          <h1 className="text-2xl font-bold text-gray-900">
            Bienvenue, {user.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-gray-600 mt-1">Planifiez et gérez vos projections</p>
        </div>

        <div className="flex-1 overflow-auto p-8">
          {rendreContenu()}
        </div>
      </div>

      {/* ── Toast notification ── */}
      {notification && (
        <div className={`fixed bottom-6 right-6 px-6 py-4 rounded-lg shadow-lg text-white flex items-center gap-3 z-50 ${
          notification.type === 'success' ? 'bg-green-500' : 'bg-red-500'
        }`}>
          {notification.type === 'success' ? <Check size={20} /> : <AlertCircle size={20} />}
          {notification.message}
        </div>
      )}
    </div>
  );
}