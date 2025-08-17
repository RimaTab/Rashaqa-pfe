import Link from 'next/link';
import { useState, useRef, useEffect } from 'react';
import { Menu, X, ChevronDown, User, Bell, LogOut } from 'lucide-react';
import { useRouter } from 'next/router';

export default function RASHAQANavbar() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showOutilsMenu, setShowOutilsMenu] = useState(false);
  const [userData, setUserData] = useState(null);
  const userMenuRef = useRef(null);
  const outilsMenuRef = useRef(null);

  // Charger les données utilisateur
  useEffect(() => {
    const storedUserData = localStorage.getItem('userData');
    if (storedUserData) {
      setUserData(JSON.parse(storedUserData));
    }
  }, []);

  // Fermer les menus lors du clic à l'extérieur
  useEffect(() => {
    function handleClickOutside(event) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
      if (outilsMenuRef.current && !outilsMenuRef.current.contains(event.target)) {
        setShowOutilsMenu(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('userData');
    localStorage.removeItem('token');
    router.push('/login');
  };

  // Je retire ACTUALITÉS et FORUM du tableau navigationLinks
  const navigationLinks = [
    { href: '#', label: 'OUTILS MINCEUR' },
    // { href: '/actualites', label: 'ACTUALITÉS' },
    // { href: '/forum', label: 'FORUM' },
    { href: '/abonnement', label: 'ABONNEMENT' },
    { href: '/aide', label: 'AIDE' }
  ];

  return (
    <nav className="bg-white border-b border-gray-200 px-4 py-0 shadow-sm">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between h-16">
          {/* Logo Section */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-2">
              <img src="/logoo.png" alt="Logo Rashaqa" className="h-8 w-8 object-contain" />
              <span className="font-bold text-xl text-rose-800">Rashaqa</span>
            </Link>
          </div>

          {/* Navigation Links - Desktop */}
          <div className="hidden lg:flex items-center space-x-8">
            {/* Outils Minceur Dropdown */}
            <div className="relative" ref={outilsMenuRef}>
              <button
                onClick={() => setShowOutilsMenu(!showOutilsMenu)}
                className="flex items-center space-x-1 text-gray-600 hover:text-gray-900 font-medium text-sm transition-colors duration-200"
              >
                <span>OUTILS MINCEUR</span>
                <ChevronDown size={14} />
              </button>
              
              {/* Outils Dropdown Menu */}
              {showOutilsMenu && (
                <div className="absolute left-0 mt-2 w-64 bg-white rounded-md shadow-lg py-2 z-50 border border-gray-200">
                  <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wide border-b border-gray-100">
                    TOUS LES OUTILS
                  </div>
                  <Link
                    href="/dashboard"
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors duration-200"
                    onClick={() => setShowOutilsMenu(false)}
                  >
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">📊</span>
                      <span>Tableau de bord</span>
                    </div>
                  </Link>
                  <Link
                    href="/profile"
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors duration-200"
                    onClick={() => setShowOutilsMenu(false)}
                  >
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">📅</span>
                      <span>Planificateur de Repas</span>
                    </div>
                  </Link>
                  <Link
                    href="/journal"
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors duration-200"
                    onClick={() => setShowOutilsMenu(false)}
                  >
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">📖</span>
                      <span>Journal alimentaire</span>
                    </div>
                  </Link>
                  <Link
                    href="/calories"
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors duration-200"
                    onClick={() => setShowOutilsMenu(false)}
                  >
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">🔥</span>
                      <span>Calcul Calories</span>
                    </div>
                  </Link>
                  <Link
                    href="/bilans"
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors duration-200"
                    onClick={() => setShowOutilsMenu(false)}
                  >
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">✅</span>
                      <span>Mes bilans</span>
                    </div>
                  </Link>
                  <Link
                    href="/messages"
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors duration-200"
                    onClick={() => setShowOutilsMenu(false)}
                  >
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">💬</span>
                      <span>Message</span>
                    </div>
                  </Link>
                  <Link
                    href="/nutritionniste"
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors duration-200"
                    onClick={() => setShowOutilsMenu(false)}
                  >
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">👩‍⚕️</span>
                      <span>Contacter nutritionniste</span>
                    </div>
                  </Link>
                </div>
              )}
            </div>
            
            {/* Other Navigation Links */}
            {navigationLinks.slice(1).map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-gray-600 hover:text-gray-900 font-medium text-sm transition-colors duration-200"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right Section */}
          <div className="flex items-center space-x-4">
            {/* Notification Badge */}
            <div className="relative">
              <div className="bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">
                1
              </div>
            </div>



            {/* User Menu */}
            {userData ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center space-x-2 text-gray-700 hover:text-gray-900 transition-colors duration-200"
                >
                  <User size={20} />
                  <span className="hidden md:block font-medium">
                    {userData.firstName || 'Utilisateur'}
                  </span>
                  <ChevronDown size={16} />
                </button>

                {/* User Dropdown Menu */}
                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 border border-gray-200">
                    <Link
                      href="/mon-compte"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors duration-200"
                      onClick={() => setShowUserMenu(false)}
                    >
                      <div className="flex items-center space-x-2">
                        <User size={16} />
                        <span>Mon Compte</span>
                      </div>
                    </Link>
                    <Link
                      href="/profile"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors duration-200"
                      onClick={() => setShowUserMenu(false)}
                    >
                      <div className="flex items-center space-x-2">
                        <User size={16} />
                        <span>Mon Profil</span>
                      </div>
                    </Link>
                    <Link
                      href="/notifications"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors duration-200"
                      onClick={() => setShowUserMenu(false)}
                    >
                      <div className="flex items-center space-x-2">
                        <Bell size={16} />
                        <span>Notifications</span>
                      </div>
                    </Link>
                    <hr className="my-1" />
                    <button
                      onClick={handleLogout}
                      className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100 transition-colors duration-200"
                    >
                      <div className="flex items-center space-x-2">
                        <LogOut size={16} />
                        <span>Déconnexion</span>
                      </div>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  href="/login"
                  className="text-gray-600 hover:text-gray-900 font-medium text-sm transition-colors duration-200"
                >
                  Connexion
                </Link>
                <Link
                  href="/signup"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-medium text-sm transition-colors duration-200"
                >
                  S'inscrire
                </Link>
              </div>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setOpen(!open)}
              className="lg:hidden p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors duration-200"
            >
              {open ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {open && (
          <div className="lg:hidden border-t border-gray-200 py-4">
            <div className="flex flex-col space-y-3">
              {navigationLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-gray-600 hover:text-gray-900 font-medium text-sm px-4 py-2 hover:bg-gray-50 rounded transition-colors duration-200"
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              
              {!userData && (
                <div className="flex flex-col space-y-2 px-4 pt-4 border-t border-gray-200">
                  <Link
                    href="/login"
                    className="text-center text-gray-600 hover:text-gray-900 font-medium text-sm py-2 hover:bg-gray-50 rounded transition-colors duration-200"
                    onClick={() => setOpen(false)}
                  >
                    Connexion
                  </Link>
                  <Link
                    href="/signup"
                    className="text-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-medium text-sm transition-colors duration-200"
                    onClick={() => setOpen(false)}
                  >
                    S'inscrire
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
