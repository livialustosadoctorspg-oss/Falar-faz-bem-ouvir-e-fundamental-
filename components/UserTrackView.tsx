
import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Report, Message } from '../types';
import { STATUS_LABELS } from '../constants';

interface UserTrackViewProps {
  reports: Report[];
  onAddMessage: (reportId: string, updates: Partial<Report>) => void;
}

const UserTrackView: React.FC<UserTrackViewProps> = ({ reports, onAddMessage }) => {
  const location = useLocation();
  const [code, setCode] = useState('');
  const [foundReport, setFoundReport] = useState<Report | null>(null);
  const [error, setError] = useState('');
  const [userMsg, setUserMsg] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const codeParam = params.get('code');
    if (codeParam) {
      setCode(codeParam);
      const report = reports.find(r => r.trackingCode === codeParam.toUpperCase().trim());
      if (report) {
        setFoundReport(report);
      } else {
        setError('Código não encontrado. Verifique se digitou corretamente.');
      }
    }
  }, [location.search, reports]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = code.toUpperCase().trim();
    const report = reports.find(r => r.trackingCode === cleanCode);
    if (report) {
      setFoundReport(report);
      setError('');
    } else {
      setFoundReport(null);
      setError('Código não encontrado. Verifique se digitou corretamente.');
    }
  };

  const handleSendMessage = () => {
    if (foundReport && userMsg.trim()) {
      const newMessage: Message = {
        id: Date.now().toString(),
        author: 'USER',
        text: userMsg,
        timestamp: Date.now()
      };
      const updatedMessages = [...foundReport.messages, newMessage];
      onAddMessage(foundReport.id, { messages: updatedMessages });
      setUserMsg('');
      
      setFoundReport({
        ...foundReport,
        messages: updatedMessages
      });
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-4">
      {!foundReport ? (
        <div className="bg-white p-12 rounded-[3rem] shadow-2xl border-2 border-blue-50 text-center space-y-8 animate-fadeIn">
          <div className="w-24 h-24 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
            <i className="fas fa-search text-4xl"></i>
          </div>
          <div className="space-y-3">
            <h2 className="text-4xl font-extrabold text-slate-800 font-friendly">Acompanhar Relato</h2>
            <p className="text-slate-500 font-medium max-w-sm mx-auto">Insira o código de rastreio que você recebeu ao finalizar seu relato para ver a resposta da Ouvidoria.</p>
          </div>
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
            <input 
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Ex: AB12CD34"
              className="flex-grow p-5 border-4 border-slate-100 rounded-2xl outline-none focus:border-blue-400 text-center font-mono font-black text-2xl text-blue-700 tracking-widest transition-all"
              required
            />
            <button 
              type="submit"
              className="px-10 py-5 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-black rounded-2xl hover:scale-105 transition shadow-xl shadow-blue-100 active:scale-95"
            >
              Rastrear
            </button>
          </form>
          {error && (
            <div className="p-4 bg-red-50 text-red-600 rounded-2xl border border-red-100 font-bold flex items-center justify-center gap-2 animate-bounce">
              <i className="fas fa-exclamation-circle"></i>
              {error}
            </div>
          )}
          <div className="pt-8 text-xs text-slate-400 font-medium">
            Perdeu seu código? Por motivos de segurança e anonimato, não podemos recuperar códigos de relatos realizados sem identificação.
          </div>
        </div>
      ) : (
        <div className="space-y-6 animate-fadeIn">
          <div className="flex flex-col md:flex-row items-center justify-between bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm gap-4">
             <div className="text-center md:text-left">
                <button 
                  onClick={() => setFoundReport(null)}
                  className="text-xs font-bold text-slate-400 hover:text-blue-600 flex items-center justify-center md:justify-start gap-1 mb-3 transition uppercase tracking-widest"
                >
                  <i className="fas fa-arrow-left"></i> Voltar à busca
                </button>
                <h3 className="text-3xl font-black text-slate-800 font-friendly leading-tight">{foundReport.title}</h3>
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mt-4">
                   <div className="px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl">
                      <span className="text-xs text-slate-500 uppercase font-bold block mb-0.5">Protocolo</span>
                      <span className="font-mono font-black text-blue-600">{foundReport.trackingCode}</span>
                   </div>
                   <div className={`px-4 py-2 border rounded-xl flex flex-col items-center md:items-start ${STATUS_LABELS[foundReport.status].color}`}>
                      <span className="text-[10px] opacity-70 uppercase font-bold block mb-0.5">Situação atual</span>
                      <span className="font-black text-xs">{STATUS_LABELS[foundReport.status].label}</span>
                   </div>
                </div>
             </div>
             <div className="hidden md:block w-24 h-24 bg-gradient-to-br from-green-50 to-blue-50 rounded-3xl flex items-center justify-center border border-white">
                <i className="fas fa-envelope-open-text text-4xl text-blue-400"></i>
             </div>
          </div>

          <div className="bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 overflow-hidden">
             <div className="p-8 bg-gradient-to-r from-slate-50 to-white border-b">
                <div className="flex items-center gap-2 mb-4">
                  <span className="w-8 h-8 rounded-full bg-orange-100 text-orange-500 flex items-center justify-center text-xs font-bold">
                    <i className="fas fa-user"></i>
                  </span>
                  <h4 className="font-bold text-slate-800 text-sm uppercase tracking-widest">Seu Relato Original</h4>
                </div>
                <p className="text-slate-600 italic leading-relaxed text-lg">"{foundReport.description}"</p>
             </div>

             <div className="p-8 h-[500px] overflow-y-auto bg-slate-50/20 flex flex-col space-y-6">
                {foundReport.messages.length === 0 ? (
                  <div className="flex-grow flex flex-col items-center justify-center text-slate-400 space-y-4">
                    <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-inner animate-pulse">
                      <i className="fas fa-clock text-3xl text-orange-200"></i>
                    </div>
                    <div className="text-center">
                      <p className="font-bold text-slate-500">Aguardando resposta da Ouvidoria.</p>
                      <p className="text-xs">Verifique novamente em alguns dias. Nosso prazo de resposta é de até 48h úteis.</p>
                    </div>
                  </div>
                ) : (
                  foundReport.messages.map(msg => (
                    <div key={msg.id} className={`flex ${msg.author === 'USER' ? 'justify-end' : 'justify-start'} animate-scaleUp`}>
                      <div className={`max-w-[85%] p-5 rounded-[2rem] shadow-sm ${msg.author === 'USER' ? 'bg-green-600 text-white rounded-tr-none shadow-green-100' : 'bg-white border border-blue-100 text-slate-800 rounded-tl-none'}`}>
                        {msg.author === 'ADMIN' && (
                          <div className="flex items-center gap-2 mb-2">
                            <span className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px]">
                              <i className="fas fa-shield-alt"></i>
                            </span>
                            <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Equipe de Ouvidoria</span>
                          </div>
                        )}
                        <p className="text-sm font-medium leading-relaxed">{msg.text}</p>
                        <span className="text-[9px] opacity-70 block mt-3 font-bold text-right uppercase">
                          {new Date(msg.timestamp).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  ))
                )}
             </div>

             <div className="p-8 border-t bg-white relative">
                <div className="flex gap-3">
                  <input 
                    type="text"
                    value={userMsg}
                    onChange={(e) => setUserMsg(e.target.value)}
                    placeholder="Algo a acrescentar?"
                    className="flex-grow p-5 bg-slate-50 border-2 border-slate-50 rounded-2xl outline-none focus:border-green-400 focus:bg-white transition-all font-medium"
                  />
                  <button 
                    onClick={handleSendMessage}
                    disabled={!userMsg.trim()}
                    className="bg-green-600 text-white px-8 rounded-2xl hover:bg-green-700 transition-all disabled:opacity-50 shadow-xl shadow-green-100 hover:scale-105 active:scale-95"
                  >
                    <i className="fas fa-paper-plane"></i>
                  </button>
                </div>
                <div className="mt-4 flex items-center justify-center gap-2">
                  <i className={`fas fa-user-lock text-[10px] ${foundReport.isAnonymous ? 'text-orange-400' : 'text-green-400'}`}></i>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                    Modo {foundReport.isAnonymous ? 'Anônimo Ativado' : 'Identificado'}
                  </p>
                </div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserTrackView;
