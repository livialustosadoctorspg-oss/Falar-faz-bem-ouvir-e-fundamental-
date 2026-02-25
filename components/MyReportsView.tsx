
import React, { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Report } from '../types';
import { STATUS_LABELS } from '../constants';

interface MyReportsViewProps {
  reports: Report[];
}

const MyReportsView: React.FC<MyReportsViewProps> = ({ reports }) => {
  const [myCodes, setMyCodes] = useState<string[]>([]);
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('voxinterna_my_codes');
    if (saved) {
      setMyCodes(JSON.parse(saved));
    }
  }, []);

  const myReports = myCodes
    .map(code => reports.find(r => r.trackingCode === code))
    .filter(Boolean) as Report[];

  const removeCode = (e: React.MouseEvent, code: string) => {
    e.preventDefault();
    e.stopPropagation();
    const updated = myCodes.filter(c => c !== code);
    setMyCodes(updated);
    localStorage.setItem('voxinterna_my_codes', JSON.stringify(updated));
  };

  const handleOpenReport = (code: string) => {
    navigate(`/track?code=${code}`);
  };

  const exportCodes = () => {
    const dataStr = JSON.stringify(myCodes, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `meus_protocolos_${new Date().getTime()}.json`;

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (Array.isArray(json)) {
          const updated = Array.from(new Set([...myCodes, ...json]));
          setMyCodes(updated);
          localStorage.setItem('voxinterna_my_codes', JSON.stringify(updated));
          alert('Protocolos sincronizados com sucesso!');
        }
      } catch (err) {
        alert('Erro ao carregar protocolos.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-4xl font-black text-slate-800 font-friendly leading-tight">Meus Relatos</h2>
          <p className="text-slate-500 font-medium mt-2">Veja o progresso de suas mensagens enviadas.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={handleImportClick}
            className="px-4 py-3 bg-white border-2 border-green-200 text-green-600 font-bold rounded-2xl hover:bg-green-50 transition shadow-sm flex items-center gap-2 text-xs uppercase tracking-widest"
            title="Importar códigos salvos em outro celular/PC"
          >
            <i className="fas fa-upload"></i>
            Sincronizar
          </button>
          <Link 
            to="/new-report"
            className="px-6 py-3 bg-orange-500 text-white font-black rounded-2xl hover:bg-orange-600 transition shadow-lg shadow-orange-100 flex items-center gap-2 text-sm uppercase tracking-widest"
          >
            <i className="fas fa-plus"></i>
            Novo Relato
          </Link>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileImport} 
            accept=".json" 
            className="hidden" 
          />
        </div>
      </div>

      {myReports.length === 0 ? (
        <div className="bg-white/60 backdrop-blur-sm p-16 rounded-[3rem] border-4 border-dashed border-slate-200 text-center space-y-6">
          <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto shadow-inner text-slate-300">
            <i className="fas fa-folder-open text-3xl"></i>
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-black text-slate-400 uppercase tracking-widest">Nenhum relato aqui</h3>
            <p className="text-slate-400 text-sm font-medium max-w-xs mx-auto">Relatos feitos neste aparelho aparecerão aqui automaticamente.</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {myReports.map(report => (
            <div 
              key={report.id}
              onClick={() => handleOpenReport(report.trackingCode)}
              className="bg-white p-6 rounded-[2.5rem] shadow-xl border border-slate-50 hover:border-blue-300 hover:scale-[1.02] transition-all cursor-pointer group relative overflow-hidden"
            >
              <div className="flex justify-between items-start mb-4">
                <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${STATUS_LABELS[report.status].color}`}>
                  {STATUS_LABELS[report.status].label}
                </span>
                <button 
                  onClick={(e) => removeCode(e, report.trackingCode)}
                  className="w-8 h-8 flex items-center justify-center text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
                  title="Esconder deste navegador"
                >
                  <i className="fas fa-times"></i>
                </button>
              </div>

              <div className="mb-6">
                <h4 className="text-lg font-black text-slate-800 line-clamp-1">{report.title}</h4>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">{report.category}</p>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                <div className="flex flex-col">
                  <span className="text-[9px] text-slate-400 uppercase font-black tracking-tighter">Protocolo</span>
                  <span className="font-mono font-black text-blue-600 text-sm">{report.trackingCode}</span>
                </div>
                <div className="flex items-center gap-2 text-blue-500 font-black text-[10px] uppercase tracking-widest group-hover:translate-x-1 transition-transform">
                  Ver Resposta
                  <i className="fas fa-arrow-right"></i>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="p-8 bg-white/50 rounded-[2.5rem] border border-white/60 backdrop-blur-sm grid md:grid-cols-2 gap-8">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-blue-500 shrink-0 shadow-sm">
            <i className="fas fa-info-circle"></i>
          </div>
          <div className="space-y-1">
            <h5 className="text-xs font-black text-slate-700 uppercase tracking-widest">Privacidade Local</h5>
            <p className="text-[10px] text-slate-500 leading-relaxed font-medium">
              Os dados são salvos apenas neste aparelho. Se você limpar o histórico do navegador, esta lista será apagada.
            </p>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-4 bg-white/40 p-4 rounded-3xl">
          <p className="text-[10px] text-slate-600 font-bold flex-grow text-center sm:text-left">
            Deseja acessar seus protocolos em outro celular ou computador?
          </p>
          <button 
            onClick={exportCodes}
            className="w-full sm:w-auto px-4 py-2 bg-blue-600 text-white text-[10px] font-black uppercase rounded-xl hover:bg-blue-700 transition"
          >
            <i className="fas fa-download mr-2"></i>
            Salvar Cópia (Backup)
          </button>
        </div>
      </div>
    </div>
  );
};

export default MyReportsView;
