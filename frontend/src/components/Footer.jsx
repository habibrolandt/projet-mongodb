import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Facebook, Twitter, Instagram, Linkedin, Send, Heart } from 'lucide-react';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [formStatus, setFormStatus] = useState('');

  const handleSubmitContact = async (e) => {
    e.preventDefault();
    if (!email.trim() || !message.trim()) {
      setFormStatus('Veuillez remplir tous les champs');
      return;
    }
    // Simuler l'envoi (à remplacer par votre API)
    setFormStatus('✓ Message envoyé avec succès!');
    setEmail('');
    setMessage('');
    setTimeout(() => setFormStatus(''), 3000);
  };

  const quickLinks = [
    { label: 'Accueil', href: '/' },
    { label: 'Films', href: '/films' },
    { label: 'Aide', href: '/aide' },
    { label: 'Planning', href: '/planning' }
  ];

  const categories = [
    { label: 'Histoire', href: '#' },
    { label: 'Culture', href: '#' },
    { label: 'Nature', href: '#' },
    { label: 'Société', href: '#' },
    { label: 'Art & Artisanat', href: '#' }
  ];

  const socialLinks = [
    { icon: Facebook, href: 'https://facebook.com', label: 'Facebook' },
    { icon: Twitter, href: 'https://twitter.com', label: 'Twitter' },
    { icon: Instagram, href: 'https://instagram.com', label: 'Instagram' },
    { icon: Linkedin, href: 'https://linkedin.com', label: 'LinkedIn' }
  ];

  const legalLinks = [
    { label: 'Conditions d\'utilisation', href: '#' },
    { label: 'Politique de confidentialité', href: '#' },
    { label: 'Politique de cookies', href: '#' },
    { label: 'Mentions légales', href: '#' }
  ];

  return (
    <footer className="bg-gradient-to-b from-gray-900 via-gray-800 to-black text-gray-100 relative overflow-hidden">
      {/* Décoration background */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-20 right-0 w-72 h-72 bg-red-600 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-red-600 rounded-full blur-3xl"></div>
      </div>

      {/* Contenu principal */}
      <div className="relative">
        {/* Section supérieure */}
        <div className="container mx-auto px-4 py-16 lg:py-20">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
            {/* Colonne 1: Logo et Description */}
            <div className="lg:col-span-1 space-y-4">
              <div className="flex items-center gap-3 mb-6">
                
                <h3 className="text-2xl font-black bg-gradient-to-r from-red-600 to-red-400 bg-clip-text text-transparent">
                  Doc-Tunis
                </h3>
              </div>
              <p className="text-gray-400 text-sm leading-relaxed">
                Votre portail vers les meilleurs documentaires sur la Tunisie. Découvrez, explorez et immergez-vous dans la riche culture tunisienne.
              </p>
              <div className="flex gap-3 pt-4">
                {socialLinks.map(({ icon: Icon, href, label }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 bg-gray-700 hover:bg-red-600 rounded-lg transition-all duration-300 hover:scale-110 group"
                    title={label}
                  >
                    <Icon size={18} className="text-gray-300 group-hover:text-white transition-colors" />
                  </a>
                ))}
              </div>
            </div>

            {/* Colonne 2: Liens rapides */}
            <div className="space-y-4">
              <h4 className="text-lg font-bold text-white">Liens Rapides</h4>
              <ul className="space-y-3">
                {quickLinks.map(({ label, href }) => (
                  <li key={label}>
                    <Link
                      to={href}
                      className="text-gray-400 hover:text-red-500 transition-colors duration-300 flex items-center gap-2 group"
                    >
                      <span className="w-1 h-1 bg-red-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></span>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Colonne 3: Catégories */}
            <div className="space-y-4">
              <h4 className="text-lg font-bold text-white">Catégories Populaires</h4>
              <ul className="space-y-3">
                {categories.map(({ label, href }) => (
                  <li key={label}>
                    <a
                      href={href}
                      className="text-gray-400 hover:text-red-500 transition-colors duration-300 flex items-center gap-2 group"
                    >
                      <span className="w-1 h-1 bg-red-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></span>
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Colonne 4: Newsletter et Contact */}
            <div className="space-y-4">
              <h4 className="text-lg font-bold text-white">Restons Connectés</h4>
              <p className="text-gray-400 text-sm">
                Abonnez-vous à notre newsletter pour les dernières actualités.
              </p>
              <form onSubmit={(e) => {
                e.preventDefault();
                // À implémenter avec votre API
                alert('Merci de votre intérêt! Implémentez l\'API newsletter.');
              }} className="space-y-2">
                <div className="relative">
                  <input
                    type="email"
                    placeholder="Votre email"
                    className="w-full px-4 py-3 bg-gray-700 text-white rounded-lg border border-gray-600 focus:border-red-500 focus:outline-none transition-colors placeholder-gray-400"
                  />
                  <button
                    type="submit"
                    className="absolute right-1 top-1/2 -translate-y-1/2 p-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
                  >
                    <Send size={16} className="text-white" />
                  </button>
                </div>
              </form>

              <div className="pt-4 space-y-3 border-t border-gray-700">
                <h5 className="text-sm font-bold text-white">Nous Contacter</h5>
                <div className="space-y-2 text-sm text-gray-400">
                  <a href="tel:+21698765432" className="flex items-center gap-2 hover:text-red-500 transition-colors group">
                    <Phone size={16} className="group-hover:scale-110 transition-transform" />
                    +216 98 765 432
                  </a>
                  <a href="mailto:contact@doctunis.com" className="flex items-center gap-2 hover:text-red-500 transition-colors group">
                    <Mail size={16} className="group-hover:scale-110 transition-transform" />
                    contact@doctunis.com
                  </a>
                  <div className="flex items-center gap-2">
                    <MapPin size={16} />
                    <span>Tunis, Tunisie</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Formulaire de contact (version complète) */}
          <div className="bg-gradient-to-r from-gray-800 to-gray-700 rounded-xl p-8 mb-12 border border-gray-600">
            <div className="grid lg:grid-cols-2 gap-8">
              <div>
                <h3 className="text-2xl font-bold text-white mb-4">Envoyez-nous un Message</h3>
                <p className="text-gray-300 mb-6">
                  Avez-vous des questions, des suggestions ou simplement envie de discuter? Nous aimerions vous entendre!
                </p>
              </div>
              <form onSubmit={handleSubmitContact} className="space-y-4">
                <input
                  type="email"
                  placeholder="Votre adresse email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-600 text-white rounded-lg border border-gray-500 focus:border-red-500 focus:outline-none transition-colors placeholder-gray-400"
                  required
                />
                <textarea
                  placeholder="Votre message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-600 text-white rounded-lg border border-gray-500 focus:border-red-500 focus:outline-none transition-colors placeholder-gray-400 resize-none min-h-24"
                  required
                ></textarea>
                <button
                  type="submit"
                  className="w-full px-6 py-3 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-lg font-bold hover:from-red-700 hover:to-red-800 transition-all duration-300 hover:shadow-lg hover:shadow-red-500/25 flex items-center justify-center gap-2"
                >
                  <Send size={18} />
                  Envoyer le Message
                </button>
                {formStatus && (
                  <p className={`text-sm font-semibold ${formStatus.includes('✓') ? 'text-green-400' : 'text-red-400'}`}>
                    {formStatus}
                  </p>
                )}
              </form>
            </div>
          </div>
        </div>

        {/* Ligne de séparation */}
        <div className="border-t border-gray-700"></div>

        {/* Bas de page */}
        <div className="container mx-auto px-4 py-8">
          <div className="grid md:grid-cols-2 gap-8 mb-6">
            <div className="flex flex-wrap gap-4">
              {legalLinks.map(({ label, href }) => (
                <a
                  key={label}
                  href={href}
                  className="text-gray-400 hover:text-red-500 text-sm transition-colors duration-300"
                >
                  {label}
                </a>
              ))}
            </div>
          </div>

          {/* Copyright */}
          <div className="text-center pt-6 border-t border-gray-700">
            <p className="text-gray-400 text-sm flex items-center justify-center gap-2">
              © 2024 Doc-Tunis. Tous droits réservés.
              
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}