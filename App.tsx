
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { Report, ReportStatus, AdminCredentials } from './types';
import Header from './components/Header';
import LandingPage from './components/LandingPage';
import ReportForm from './components/ReportForm';
import AdminDashboard from './components/AdminDashboard';
import UserTrackView from './components/UserTrackView';
import MyReportsView from './components/MyReportsView';

const App: React.FC = () => {
  const [reports, setReports] = useState<Report[]>(() => {
    const saved = localStorage.getItem('voxinterna_reports');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [admin, setAdmin] = useState<AdminCredentials>({ isAdmin: false });

  useEffect(() => {
    localStorage.setItem('voxinterna_reports', JSON.stringify(reports));
  }, [reports]);

  const addReport = (report: Report) => {
    setReports(prev => [report, ...prev]);
  };

  const updateReport = (reportId: string, updates: Partial<Report>) => {
    setReports(prev => prev.map(r => r.id === reportId ? { ...r, ...updates } : r));
  };

  const importAllReports = (importedReports: Report[]) => {
    // Mescla os novos mantendo os existentes (evita duplicatas por ID)
    setReports(prev => {
      const existingIds = new Set(prev.map(r => r.id));
      const newOnes = importedReports.filter(r => !existingIds.has(r.id));
      return [...newOnes, ...prev];
    });
  };

  const loginAdmin = () => setAdmin({ isAdmin: true });
  const logoutAdmin = () => setAdmin({ isAdmin: false });

  return (
    <HashRouter>
      <div className="min-h-screen flex flex-col overflow-x-hidden">
        <Header isAdmin={admin.isAdmin} onLogout={logoutAdmin} />
        
        <main className="flex-grow container mx-auto px-4 py-6 md:py-10 max-w-6xl">
          <div className="min-h-[70vh] w-full">
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/new-report" element={<ReportForm onSubmit={addReport} />} />
              <Route path="/my-reports" element={<MyReportsView reports={reports} />} />
              <Route 
                path="/track" 
                element={<UserTrackView reports={reports} onAddMessage={updateReport} />} 
              />
              <Route 
                path="/admin" 
                element={
                  admin.isAdmin ? (
                    <AdminDashboard 
                      reports={reports} 
                      onUpdateReport={updateReport} 
                      onImportReports={importAllReports}
                    />
                  ) : (
                    <AdminLogin onLogin={loginAdmin} />
                  )
                } 
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </main>

        <footer className="py-8 text-center border-t border-slate-200/50 bg-white/30 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-2">
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em]">
              &copy; 2024 Falar faz bem - Projeto Doctor's - Ouvidoria Interna
            </p>
            <Link 
              to="/admin" 
              className="text-slate-300 hover:text-slate-400 text-[8px] font-black uppercase tracking-widest transition-colors opacity-30 hover:opacity-100"
            >
              Acesso Restrito
            </Link>
          </div>
        </footer>
      </div>
    </HashRouter>
  );
};

const AdminLogin: React.FC<{ onLogin: () => void }> = ({ onLogin }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'Senhadoc96*') {
      onLogin();
    } else {
      setError('Senha administrativa incorreta.');
    }
  };

  return (
    <div className="max-w-md mx-auto p-8 bg-white rounded-[2.5rem] shadow-2xl border border-blue-100 animate-scaleUp">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <i className="fas fa-lock text-2xl"></i>
        </div>
        <h2 className="text-2xl font-black text-slate-800 font-friendly">Painel RH</h2>
        <p className="text-slate-500 text-sm">Área exclusiva para a equipe de ouvidoria.</p>
      </div>
      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-1 ml-1">Senha</label>
          <input 
            type="password" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-400 focus:bg-white outline-none transition-all font-medium text-center"
            placeholder="Digite a senha"
          />
        </div>
        {error && <p className="text-red-500 text-xs font-bold text-center bg-red-50 p-3 rounded-xl">{error}</p>}
        <button 
          type="submit"
          className="w-full py-4 bg-blue-600 text-white font-black uppercase tracking-widest rounded-2xl hover:bg-blue-700 transition shadow-lg shadow-blue-100"
        >
          Acessar Sistema
        </button>
      </form>
    </div>
  );
};

export default App;
