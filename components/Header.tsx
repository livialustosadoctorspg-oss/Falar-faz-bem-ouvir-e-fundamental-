
import React from 'react';
import { Link, useLocation } from 'react-router-dom';

interface HeaderProps {
  isAdmin: boolean;
  onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ isAdmin, onLogout }) => {
  const location = useLocation();

  // Função para verificar se a rota atual é a ativa
  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="bg-white/90 backdrop-blur-lg border-b border-slate-200 sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-20">
          <Link to="/" className="flex items-center gap-3 group shrink-0">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-orange-600 rounded-xl flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform">
              <i className="fas fa-heart"></i>
            </div>
            <div className="hidden sm:flex flex-col">
              <span className="text-lg font-black font-friendly text-slate-800 leading-none">Falar faz bem</span>
              <span className="text-[9px] font-black uppercase tracking-widest text-blue-500">Projeto Doctor's</span>
            </div>
          </Link>

          {/* Navegação Estilo Abas */}
          <nav className="flex items-center bg-slate-100 p-1.5 rounded-2xl gap-1">
            <TabLink to="/" active={isActive('/')} label="Início" icon="fa-home" color="text-slate-600" activeColor="bg-white text-orange-500 shadow-sm" />
            <TabLink to="/new-report" active={isActive('/new-report')} label="Relatar" icon="fa-plus" color="text-slate-600" activeColor="bg-white text-green-600 shadow-sm" />
            <TabLink to="/my-reports" active={isActive('/my-reports')} label="Meus Relatos" icon="fa-list" color="text-slate-600" activeColor="bg-white text-blue-600 shadow-sm" />
            <TabLink to="/track" active={isActive('/track')} label="Rastrear" icon="fa-search" color="text-slate-600" activeColor="bg-white text-slate-900 shadow-sm" />
          </nav>

          <div className="flex items-center gap-2">
            {isAdmin && (
              <div className="flex items-center gap-2">
                <Link to="/admin" className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all ${isActive('/admin') ? 'bg-blue-600 text-white shadow-blue-200 shadow-lg' : 'bg-blue-50 text-blue-600 hover:bg-blue-100'}`}>
                  <i className="fas fa-chart-line"></i>
                </Link>
                <button 
                  onClick={onLogout}
                  className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                  title="Sair"
                >
                  <i className="fas fa-power-off"></i>
                </button>
              </div>
            )}
            {/* O link de login público foi removido daqui para ficar "escondido" no rodapé */}
          </div>
        </div>
      </div>
    </header>
  );
};

// Componente auxiliar para links de aba
const TabLink: React.FC<{ to: string, active: boolean, label: string, icon: string, color: string, activeColor: string }> = ({ to, active, label, icon, color, activeColor }) => (
  <Link 
    to={to} 
    className={`px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-all duration-300 ${active ? activeColor : `${color} hover:bg-slate-200`}`}
  >
    <i className={`fas ${icon} text-sm`}></i>
    <span className="hidden md:inline">{label}</span>
  </Link>
);

export default Header;
