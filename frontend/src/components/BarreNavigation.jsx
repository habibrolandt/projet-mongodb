import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Camera, LayoutDashboard, Menu, X, ChevronDown, Home, Film, HelpCircle } from 'lucide-react';

export default function BarreNavigation({ openModal, user, onLogout, onUpdatePhoto }) {
  const [menuOuvert, setMenuOuvert] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const liens = [
    { nom: 'Accueil', href: '/', icon: Home },
    { nom: 'Films', href: '/films', icon: Film },
    { nom: 'Aide', href: '/aide', icon: HelpCircle }
  ];

  if (user) {
    liens.push({ nom: 'Planning', href: '/planning', icon: LayoutDashboard });
  }

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getInitials = (name) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('Veuillez sélectionner une image');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpdatePhoto(reader.result);
        event.target.value = '';
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDashboardClick = () => {
    const dashboardRoutes = {
      'admin': '/admin-dashboard',
      'respoInspection': '/inspection-dashboard',
      'respoProduction': '/production-dashboard',
    };
    navigate(dashboardRoutes[user?.role] || '/dashboard');
    setDropdownOpen(false);
    setMenuOuvert(false);
  };

  return (
    <nav className="sticky top-0 z-50 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 shadow-xl border-b border-slate-700/50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-20">

          {/* Logo */}
          <Link to="/" className="flex items-center group">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-red-500 to-orange-500 rounded-lg blur opacity-60 group-hover:opacity-90 transition duration-300"></div>
              <div className="relative px-4 py-2 bg-slate-900 rounded-lg border border-slate-700 group-hover:border-red-500/50 transition-colors">
                <span className="text-white text-2xl font-black tracking-tight">
                  Doc<span className="text-red-500">-</span>Tunis
                </span>
              </div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {liens.map((lien) => {
              const Icon = lien.icon;
              return (
                <Link
                  key={lien.nom}
                  to={lien.href}
                  className="group relative px-4 py-2 text-slate-300 hover:text-white transition-all duration-300 flex items-center gap-2 rounded-lg hover:bg-white/5"
                >
                  <Icon size={18} className="group-hover:scale-110 transition-transform text-slate-400 group-hover:text-red-400" />
                  <span className="font-medium">{lien.nom}</span>
                  <span className="absolute bottom-0 left-4 right-4 h-0.5 bg-gradient-to-r from-red-500 to-orange-400 scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left rounded-full"></span>
                </Link>
              );
            })}
          </div>

          {/* Right Section */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-white/5 border border-transparent hover:border-slate-600 transition-all duration-300 group"
                >
                  {user.photo ? (
                    <img
                      src={user.photo}
                      alt={user.name}
                      className="w-10 h-10 rounded-full object-cover ring-2 ring-red-500/30 group-hover:ring-red-500 transition-all"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center ring-2 ring-red-500/20 group-hover:ring-red-500/50 transition-all">
                      <span className="text-white text-sm font-bold">{getInitials(user.name)}</span>
                    </div>
                  )}
                  <div className="text-left">
                    <p className="text-white font-semibold text-sm">{user.name.split(' ')[0]}</p>
                    <p className="text-slate-400 text-xs capitalize">{user.role}</p>
                  </div>
                  <ChevronDown size={16} className={`text-slate-400 transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* Dropdown Menu */}
                {dropdownOpen && (
                  <div className="absolute right-0 mt-3 w-56 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl overflow-hidden">
                    <div className="bg-slate-900/80 px-4 py-3 border-b border-slate-700">
                      <p className="text-white font-semibold text-sm">{user.name}</p>
                      <p className="text-slate-400 text-xs">{user.email}</p>
                    </div>

                    <div className="p-2 space-y-1">
                      <button
                        onClick={handleDashboardClick}
                        className="w-full text-left px-4 py-3 text-slate-300 hover:text-white hover:bg-slate-700 rounded-lg transition-colors flex items-center gap-3 font-medium text-sm"
                      >
                        <LayoutDashboard size={16} className="text-blue-400" />
                        Tableau de bord
                      </button>

                      <label className="w-full text-left px-4 py-3 text-slate-300 hover:text-white hover:bg-slate-700 rounded-lg transition-colors cursor-pointer flex items-center gap-3 font-medium text-sm group">
                        <Camera size={16} className="text-emerald-400 group-hover:scale-110 transition-transform" />
                        Changer photo
                        <input
                          type="file"
                          ref={fileInputRef}
                          accept="image/*"
                          className="hidden"
                          onChange={handleFileChange}
                        />
                      </label>

                      <div className="border-t border-slate-700 my-1"></div>

                      <button
                        onClick={() => {
                          onLogout();
                          setDropdownOpen(false);
                        }}
                        className="w-full text-left px-4 py-3 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors flex items-center gap-3 font-medium text-sm"
                      >
                        <LogOut size={16} />
                        Déconnexion
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex gap-3">
                <button
                  onClick={() => openModal('inscription')}
                  className="px-5 py-2 rounded-lg font-semibold text-white bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 transition-all duration-300 shadow-lg shadow-red-500/20 hover:shadow-red-500/40"
                >
                  Inscription
                </button>
                <button
                  onClick={() => openModal('connexion')}
                  className="px-5 py-2 rounded-lg font-semibold border border-slate-600 text-slate-300 hover:text-white hover:border-slate-400 hover:bg-white/5 transition-all duration-300"
                >
                  Connexion
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMenuOuvert(!menuOuvert)}
            className="md:hidden p-2 rounded-lg hover:bg-white/5 border border-transparent hover:border-slate-600 transition-all"
          >
            {menuOuvert ? (
              <X size={24} className="text-white" />
            ) : (
              <Menu size={24} className="text-slate-300" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {menuOuvert && (
          <div className="md:hidden border-t border-slate-700/50 py-4 space-y-1 bg-slate-900/50">
            {liens.map((lien) => {
              const Icon = lien.icon;
              return (
                <Link
                  key={lien.nom}
                  to={lien.href}
                  className="flex items-center gap-3 px-4 py-3 text-slate-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors font-medium"
                  onClick={() => setMenuOuvert(false)}
                >
                  <Icon size={18} className="text-slate-400" />
                  {lien.nom}
                </Link>
              );
            })}

            {user ? (
              <>
                <div className="border-t border-slate-700 my-2 mx-2"></div>
                <button
                  onClick={handleDashboardClick}
                  className="w-full text-left px-4 py-3 text-slate-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors flex items-center gap-3 font-medium"
                >
                  <LayoutDashboard size={18} className="text-blue-400" />
                  Tableau de bord
                </button>
                <label className="flex w-full items-center gap-3 px-4 py-3 text-slate-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors cursor-pointer font-medium">
                  <Camera size={18} className="text-emerald-400" />
                  Changer photo
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                </label>
                <button
                  onClick={() => {
                    onLogout();
                    setMenuOuvert(false);
                  }}
                  className="w-full text-left px-4 py-3 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors flex items-center gap-3 font-medium"
                >
                  <LogOut size={18} />
                  Déconnexion
                </button>
              </>
            ) : (
              <>
                <div className="border-t border-slate-700 my-2 mx-2"></div>
                <button
                  onClick={() => {
                    openModal('inscription');
                    setMenuOuvert(false);
                  }}
                  className="w-full px-4 py-3 rounded-lg font-semibold text-white bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 transition-all shadow-lg shadow-red-500/20"
                >
                  Inscription
                </button>
                <button
                  onClick={() => {
                    openModal('connexion');
                    setMenuOuvert(false);
                  }}
                  className="w-full px-4 py-3 rounded-lg font-semibold border border-slate-600 text-slate-300 hover:text-white hover:bg-white/5 transition-all"
                >
                  Connexion
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}