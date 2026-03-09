import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Home, UserPlus, Edit, Trash2, LogOut, BarChart2, Film, Users, 
  ChevronRight, TrendingUp, AlertCircle, Check, X, Search, Shield
} from 'lucide-react';
import axios from 'axios';
import Admin from '../../src/assets/Ressources/admin.jpg';

const URL_API = 'http://localhost:5001/api';

// Composant Stat Card
const StatCard = ({ icon: Icon, title, value, trend, color }) => (
  <div className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br ${color} p-6 shadow-lg hover:shadow-2xl transition-all duration-300`}>
    <div className="absolute inset-0 opacity-0 group-hover:opacity-5 transition-opacity" />
    <div className="flex items-center justify-between mb-4">
      <h3 className="text-sm font-medium text-white/80">{title}</h3>
      <div className="p-3 bg-white/20 rounded-lg group-hover:bg-white/30 transition-colors">
        <Icon className="text-white" size={20} />
      </div>
    </div>
    <div className="flex items-baseline gap-2">
      <p className="text-3xl font-bold text-white">{value}</p>
      {trend && (
        <div className="flex items-center gap-1 text-white/80 text-sm">
          <TrendingUp size={16} />
          {trend}
        </div>
      )}
    </div>
  </div>
);

// Modal Component
const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="relative w-full max-w-lg rounded-3xl bg-white shadow-2xl animate-in zoom-in-95">
        <div className="flex items-center justify-between border-b border-gray-100 px-8 py-6">
          <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <X size={20} />
          </button>
        </div>
        <div className="p-8 max-h-96 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

// User Table Row
const UserRow = ({ user, onEdit, onDelete, onChangeRole }) => (
  <tr className="border-b border-gray-200 hover:bg-blue-50/50 transition-colors">
    <td className="px-6 py-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold">
          {user.name.charAt(0).toUpperCase()}
        </div>
        <div>
          <p className="font-medium text-gray-900">{user.name}</p>
          <p className="text-sm text-gray-500">{user.email}</p>
        </div>
      </div>
    </td>
    <td className="px-6 py-4">
      <select
        value={user.role || 'utilisateur'}
        onChange={(e) => onChangeRole(user._id, e.target.value)}
        className="px-3 py-1 rounded-lg border border-gray-300 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      >
        <option value="utilisateur">Utilisateur</option>
        <option value="respoInspection">Inspection</option>
        <option value="respoProduction">Production</option>
        <option value="admin">Admin</option>
      </select>
    </td>
    <td className="px-6 py-4">
      <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
        Actif
      </span>
    </td>
    <td className="px-6 py-4">
      <div className="flex items-center gap-2">
        <button
          onClick={() => onEdit(user)}
          className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
          title="Modifier"
        >
          <Edit size={18} />
        </button>
        <button
          onClick={() => onDelete(user._id)}
          className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
          title="Supprimer"
        >
          <Trash2 size={18} />
        </button>
      </div>
    </td>
  </tr>
);

export default function DashboardAdmin({ user, onLogout }) {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [showAddUserForm, setShowAddUserForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'utilisateur' });
  const [activeMenu, setActiveMenu] = useState('statistiques');
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get(`${URL_API}/users`);
      setUsers(response.data);
    } catch (error) {
      console.error('Erreur:', error);
      showNotification('Erreur lors du chargement des utilisateurs', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await axios.post(`${URL_API}/users`, newUser);
      setNewUser({ name: '', email: '', password: '', role: 'utilisateur' });
      setShowAddUserForm(false);
      fetchUsers();
      showNotification('Utilisateur ajouté avec succès!', 'success');
    } catch (error) {
      console.error('Erreur:', error);
      showNotification('Erreur lors de l\'ajout', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditUser = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await axios.put(`${URL_API}/users/${editingUser._id}`, editingUser);
      setEditingUser(null);
      fetchUsers();
      showNotification('Utilisateur mis à jour!', 'success');
    } catch (error) {
      console.error('Erreur:', error);
      showNotification('Erreur lors de la mise à jour', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur?')) return;
    setIsLoading(true);
    try {
      await axios.delete(`${URL_API}/users/${userId}`);
      fetchUsers();
      showNotification('Utilisateur supprimé!', 'success');
    } catch (error) {
      console.error('Erreur:', error);
      showNotification('Erreur lors de la suppression', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChangeRole = async (userId, newRole) => {
    setIsLoading(true);
    try {
      await axios.put(`${URL_API}/users/${userId}/role`, { role: newRole });
      fetchUsers();
      showNotification('Rôle changé!', 'success');
    } catch (error) {
      console.error('Erreur:', error);
      showNotification('Erreur lors du changement de rôle', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const renderContent = () => {
    switch (activeMenu) {
      case 'statistiques':
        return (
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Tableau de bord</h1>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              <StatCard
                icon={Users}
                title="Utilisateurs totaux"
                value={users.length}
                trend="+20%"
                color="from-blue-500 to-blue-600"
              />
              <StatCard
                icon={Film}
                title="Films ajoutés"
                value="45"
                trend="+15%"
                color="from-purple-500 to-purple-600"
              />
              <StatCard
                icon={BarChart2}
                title="Visites du site"
                value="320"
                trend="+35%"
                color="from-emerald-500 to-emerald-600"
              />
              <StatCard
                icon={TrendingUp}
                title="Revenus"
                value="9,850€"
                trend="+25%"
                color="from-orange-500 to-orange-600"
              />
            </div>
          </div>
        );

      case 'ajouterUser':
        return (
          <div className="max-w-2xl">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Ajouter un utilisateur</h1>
              <p className="text-gray-600">Créez un nouveau compte utilisateur</p>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-8">
              <form onSubmit={handleAddUser} className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Nom complet
                  </label>
                  <input
                    type="text"
                    placeholder="Jean Dupont"
                    value={newUser.name}
                    onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    placeholder="jean@exemple.com"
                    value={newUser.email}
                    onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Mot de passe
                  </label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={newUser.password}
                    onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Rôle
                  </label>
                  <select
                    value={newUser.role}
                    onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all outline-none"
                  >
                    <option value="utilisateur">Utilisateur</option>
                    <option value="respoInspection">Responsable Inspection</option>
                    <option value="respoProduction">Responsable Production</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                >
                  {isLoading ? '⏳ En cours...' : '+ Créer l\'utilisateur'}
                </button>
              </form>
            </div>
          </div>
        );

      case 'listeUsers':
        return (
          <div>
            <div className="mb-8 flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Gestion des utilisateurs</h1>
                <p className="text-gray-600 mt-1">{users.length} utilisateur(s)</p>
              </div>
              <button
                onClick={() => setShowAddUserForm(true)}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-blue-800 transition-all"
              >
                <UserPlus size={20} />
                Ajouter
              </button>
            </div>

            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
              <div className="p-6 border-b border-gray-100">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    placeholder="Rechercher par nom ou email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all outline-none"
                  />
                </div>
              </div>

              {filteredUsers.length === 0 ? (
                <div className="p-12 text-center">
                  <Users size={48} className="mx-auto text-gray-300 mb-4" />
                  <p className="text-gray-500">Aucun utilisateur trouvé</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Utilisateur</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Rôle</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Statut</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.map((u) => (
                        <UserRow
                          key={u._id}
                          user={u}
                          onEdit={setEditingUser}
                          onDelete={handleDeleteUser}
                          onChangeRole={handleChangeRole}
                        />
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="fixed left-0 top-0 h-screen w-72 bg-gradient-to-b from-blue-600 to-blue-700 text-white shadow-xl overflow-y-auto">
        <div className="p-8">
          {/* Logo */}
          <div className="mb-8">
            <div className="h-12 w-12 bg-white/20 rounded-xl flex items-center justify-center mb-4">
              <Shield size={24} className="text-white" />
            </div>
            <h2 className="text-xl font-bold">ADMINISTRATION</h2>
            <p className="text-blue-100 text-sm">Gestion système</p>
          </div>

          {/* User Profile */}
          <div className="mb-8 pb-8 border-b border-blue-500/50">
            <img
              src={user.photo || Admin}
              alt={user.name}
              className="w-16 h-16 rounded-xl mb-4 object-cover border-4 border-white/20"
            />
            <h3 className="font-semibold text-lg">{user.name}</h3>
            <p className="text-blue-100 text-sm">Administrateur</p>
          </div>

          {/* Navigation */}
          <nav className="space-y-2">
            {[
              { id: 'statistiques', label: 'Statistiques', icon: BarChart2 },
              { id: 'listeUsers', label: 'Utilisateurs', icon: Users },
              { id: 'ajouterUser', label: 'Ajouter utilisateur', icon: UserPlus }
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveMenu(id)}
                className={`w-full text-left px-4 py-3 rounded-lg transition-all duration-200 flex items-center gap-3 ${
                  activeMenu === id
                    ? 'bg-white/20 text-white'
                    : 'text-blue-100 hover:bg-white/10'
                }`}
              >
                <Icon size={20} />
                <span className="font-medium">{label}</span>
                {activeMenu === id && <ChevronRight size={16} className="ml-auto" />}
              </button>
            ))}
          </nav>

          {/* Bottom Actions */}
          <div className="mt-auto pt-8 border-t border-blue-500/50 space-y-2">
            <button
              onClick={() => navigate('/')}
              className="w-full text-left px-4 py-3 rounded-lg text-blue-100 hover:bg-white/10 transition-all flex items-center gap-3"
            >
              <Home size={20} />
              Accueil
            </button>
            <button
              onClick={onLogout}
              className="w-full text-left px-4 py-3 rounded-lg text-blue-100 hover:bg-white/10 transition-all flex items-center gap-3"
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
            Bienvenue, Admin 👋
          </h1>
          <p className="text-gray-600 mt-1">Gérez les utilisateurs et les paramètres du système</p>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-auto p-8">
          {renderContent()}
        </div>
      </div>

      {/* Modal Add/Edit User */}
      <Modal
        isOpen={showAddUserForm}
        onClose={() => setShowAddUserForm(false)}
        title="Ajouter un utilisateur"
      >
        <form onSubmit={handleAddUser} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Nom</label>
            <input
              type="text"
              placeholder="Nom complet"
              value={newUser.name}
              onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Email</label>
            <input
              type="email"
              placeholder="email@exemple.com"
              value={newUser.email}
              onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Mot de passe</label>
            <input
              type="password"
              placeholder="••••••••"
              value={newUser.password}
              onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
              required
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 transition-all"
          >
            {isLoading ? 'En cours...' : 'Créer'}
          </button>
        </form>
      </Modal>

      {/* Modal Edit User */}
      <Modal
        isOpen={!!editingUser}
        onClose={() => setEditingUser(null)}
        title="Modifier l'utilisateur"
      >
        <form onSubmit={handleEditUser} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Nom</label>
            <input
              type="text"
              value={editingUser?.name || ''}
              onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Email</label>
            <input
              type="email"
              value={editingUser?.email || ''}
              onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none"
              required
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 transition-all"
          >
            {isLoading ? 'En cours...' : 'Mettre à jour'}
          </button>
        </form>
      </Modal>

      {/* Notification Toast */}
      {notification && (
        <div className={`fixed bottom-6 right-6 px-6 py-4 rounded-lg shadow-lg text-white flex items-center gap-3 animate-in slide-in-from-bottom ${
          notification.type === 'success' ? 'bg-green-500' : 'bg-red-500'
        }`}>
          {notification.type === 'success' ? <Check size={20} /> : <AlertCircle size={20} />}
          {notification.message}
        </div>
      )}
    </div>
  );
}