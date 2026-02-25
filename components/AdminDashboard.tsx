
import React, { useState, useRef } from 'react';
import { Report, ReportStatus, Message } from '../types';
import { STATUS_LABELS } from '../constants';
import { suggestPoliteResponse } from '../services/geminiService';

interface AdminDashboardProps {
  reports: Report[];
  onUpdateReport: (id: string, updates: Partial<Report>) => void;
  onImportReports: (reports: Report[]) => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ reports, onUpdateReport, onImportReports }) => {
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [responseMsg, setResponseMsg] = useState('');
  const [isSuggesting, setIsSuggesting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedReport = reports.find(r => r.id === selectedReportId);

  const handleStatusChange = (status: ReportStatus) => {
    if (selectedReportId) {
      onUpdateReport(selectedReportId, { status });
    }
  };

  const handleSendResponse = () => {
    if (selectedReportId && responseMsg.trim()) {
      const newMessage: Message = {
        id: Date.now().toString(),
        author: 'ADMIN',
        text: responseMsg,
        timestamp: Date.now()
      };
      const updatedMessages = [...(selectedReport?.messages || []), newMessage];
      onUpdateReport(selectedReportId, { 
        messages: updatedMessages,
        status: ReportStatus.RESPONDED 
      });
      setResponseMsg('');
    }
  };

  const handleAISuggestion = async () => {
    if (!selectedReport) return;
    setIsSuggesting(true);
    const suggestion = await suggestPoliteResponse(selectedReport.description);
    setResponseMsg(suggestion || '');
    setIsSuggesting(false);
  };

  const exportDatabase = () => {
    const dataStr = JSON.stringify(reports, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `backup_ouvidoria_${new Date().toISOString().split('T')[0]}.json`;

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
          onImportReports(json);
          alert('Dados importados com sucesso! Novos relatos foram adicionados à sua lista.');
        } else {
          alert('Arquivo inválido. Formato não reconhecido.');
        }
      } catch (err) {
        alert('Erro ao ler o arquivo. Certifique-se que é um backup válido.');
      }
    };
    reader.readAsText(file);
    // Limpa o input para permitir importar o mesmo arquivo se necessário
    e.target.value = '';
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fadeIn max-w-[1600px] mx-auto">
      {/* Sidebar - List of Reports */}
      <div className="lg:col-span-3 space-y-4">
        <div className="flex items-center justify-between mb-2 px-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center text-white shadow-lg">
              <i className="fas fa-inbox"></i>
            </div>
            <h2 className="text-xl font-black text-slate-800 font-friendly">Fila</h2>
          </div>
        </div>

        {/* Data Management Section */}
        <div className="bg-white/40 p-3 rounded-2xl border border-slate-200 mb-4 space-y-2">
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest text-center mb-2">Sincronizar Dispositivos</p>
          <div className="grid grid-cols-2 gap-2">
            <button 
              onClick={exportDatabase}
              className="flex items-center justify-center gap-2 p-2 bg-white text-blue-600 rounded-xl text-[10px] font-bold border border-blue-100 hover:bg-blue-50 transition"
              title="Baixar backup para carregar em outro aparelho"
            >
              <i className="fas fa-download"></i> Exportar
            </button>
            <button 
              onClick={handleImportClick}
              className="flex items-center justify-center gap-2 p-2 bg-white text-green-600 rounded-xl text-[10px] font-bold border border-green-100 hover:bg-green-50 transition"
              title="Carregar backup de outro aparelho"
            >
              <i className="fas fa-upload"></i> Importar
            </button>
          </div>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileImport} 
            accept=".json" 
            className="hidden" 
          />
        </div>

        <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar">
          {reports.length === 0 ? (
            <div className="bg-white/80 p-8 rounded-2xl border-2 border-dashed border-slate-200 text-center">
              <p className="text-slate-400 text-sm font-medium">Nenhum relato ainda.</p>
            </div>
          ) : (
            reports.map(report => (
              <button 
                key={report.id}
                onClick={() => setSelectedReportId(report.id)}
                className={`w-full text-left p-4 rounded-2xl border-2 transition-all duration-300 ${selectedReportId === report.id ? 'bg-white border-blue-500 shadow-xl ring-4 ring-blue-50 translate-x-1' : 'bg-white/60 border-slate-100 hover:border-blue-200 hover:shadow-md'}`}
              >
                <div className="flex justify-between items-start mb-2">
                  <span className={`text-[9px] px-2 py-0.5 rounded-full font-black uppercase tracking-widest ${STATUS_LABELS[report.status].color}`}>
                    {STATUS_LABELS[report.status].label}
                  </span>
                  <span className="text-[10px] font-bold text-slate-400">#{report.trackingCode}</span>
                </div>
                <h4 className="font-bold text-slate-800 line-clamp-1 text-sm">{report.title}</h4>
                <div className="mt-3 flex items-center justify-between text-[10px] text-slate-400 font-bold uppercase">
                  <span className="flex items-center gap-1">
                    <i className="fas fa-calendar-alt text-blue-300"></i>
                    {new Date(report.createdAt).toLocaleDateString('pt-BR')}
                  </span>
                  <span className={`${report.isAnonymous ? 'text-orange-400' : 'text-green-500'}`}>
                    {report.isAnonymous ? 'ANÔNIMO' : (report.userDepartment || 'IDENT.')}
                  </span>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Detail View */}
      <div className="lg:col-span-9">
        {selectedReport ? (
          <div className="bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 flex flex-col h-[85vh] lg:h-[90vh] overflow-hidden animate-scaleUp">
            {/* Header Area */}
            <div className="p-8 border-b bg-gradient-to-r from-blue-50/50 to-white flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest bg-blue-50 px-2 py-0.5 rounded-md">Protocolo {selectedReport.trackingCode}</span>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{selectedReport.category}</span>
                </div>
                <h3 className="text-3xl font-black text-slate-800 font-friendly leading-tight">{selectedReport.title}</h3>
              </div>
              <div className="flex items-center gap-3 bg-white p-2 rounded-2xl shadow-sm border border-slate-100">
                <span className="text-xs font-bold text-slate-400 ml-2">Status:</span>
                <select 
                  value={selectedReport.status}
                  onChange={(e) => handleStatusChange(e.target.value as ReportStatus)}
                  className="text-xs font-black p-2 bg-slate-50 border-none rounded-xl outline-none focus:ring-2 focus:ring-blue-400 cursor-pointer uppercase"
                >
                  {Object.values(ReportStatus).map(status => (
                    <option key={status} value={status}>{STATUS_LABELS[status].label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Scrollable Content Area */}
            <div className="flex-grow overflow-y-auto p-10 space-y-12 bg-slate-50/20 custom-scrollbar">
              <div className="relative">
                <div className="absolute -top-3 left-6 px-4 py-1.5 bg-orange-500 text-white text-[11px] font-black rounded-full uppercase tracking-widest shadow-lg z-10">
                  Relato do Colaborador
                </div>
                <div className="bg-white p-10 rounded-[2.5rem] border-2 border-orange-100 shadow-md">
                  <div className="flex items-center gap-4 mb-6">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg ${selectedReport.isAnonymous ? 'bg-orange-400' : 'bg-green-500'}`}>
                      <i className={`fas ${selectedReport.isAnonymous ? 'fa-user-secret' : 'fa-user'} text-xl`}></i>
                    </div>
                    <div>
                      <span className="font-black text-slate-800 block text-lg">
                        {selectedReport.isAnonymous ? 'Colaborador Anônimo' : selectedReport.userName}
                      </span>
                      {!selectedReport.isAnonymous && (
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-slate-400">{selectedReport.userEmail}</span>
                          <span className="text-xs font-black text-blue-600 uppercase tracking-wider mt-0.5">{selectedReport.userDepartment}</span>
                        </div>
                      )}
                      {selectedReport.isAnonymous && selectedReport.userDepartment && (
                        <span className="text-xs font-black text-orange-600 uppercase tracking-wider mt-0.5">Depto: {selectedReport.userDepartment}</span>
                      )}
                    </div>
                  </div>
                  <p className="text-slate-700 leading-relaxed text-xl font-medium italic">
                    "{selectedReport.description}"
                  </p>
                </div>
              </div>

              {/* Chat Thread */}
              <div className="space-y-8">
                <div className="flex items-center gap-6">
                  <div className="flex-grow h-px bg-slate-200"></div>
                  <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-[0.4em]">Histórico de Resolução</h4>
                  <div className="flex-grow h-px bg-slate-200"></div>
                </div>

                {selectedReport.messages.length === 0 ? (
                  <div className="text-center py-16 opacity-30">
                    <i className="fas fa-comments text-6xl mb-4"></i>
                    <p className="text-lg font-bold">Nenhuma resposta enviada ainda.</p>
                  </div>
                ) : (
                  selectedReport.messages.map(msg => (
                    <div key={msg.id} className={`flex ${msg.author === 'ADMIN' ? 'justify-end' : 'justify-start'} animate-scaleUp`}>
                      <div className={`max-w-[80%] p-8 rounded-[2.5rem] shadow-md ${msg.author === 'ADMIN' ? 'bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-tr-none shadow-blue-100' : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none'}`}>
                        {msg.author === 'ADMIN' && (
                          <div className="flex items-center gap-2 mb-3 opacity-80">
                            <i className="fas fa-shield-alt text-xs"></i>
                            <span className="text-xs font-black uppercase tracking-widest">Equipe de Ouvidoria</span>
                          </div>
                        )}
                        <p className="text-base font-medium leading-relaxed">{msg.text}</p>
                        <span className="text-[10px] opacity-60 block mt-4 text-right font-black">
                          {new Date(msg.timestamp).toLocaleString('pt-BR')}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Interaction Area */}
            <div className="p-10 border-t bg-white space-y-6 shadow-[0_-15px_50px_rgba(0,0,0,0.03)]">
               <div className="flex items-center justify-between">
                 <button 
                  onClick={handleAISuggestion}
                  disabled={isSuggesting}
                  className="px-6 py-2.5 bg-indigo-50 text-indigo-600 rounded-xl text-xs font-black hover:bg-indigo-100 transition-all disabled:opacity-50 flex items-center gap-2 border border-indigo-100 group"
                 >
                   <i className={`fas ${isSuggesting ? 'fa-circle-notch animate-spin' : 'fa-magic'} group-hover:rotate-12 transition-transform`}></i>
                   Assistente de Resposta (IA)
                 </button>
                 <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Digite sua resposta</span>
               </div>
               <div className="flex gap-6 items-end">
                <textarea 
                  value={responseMsg}
                  onChange={(e) => setResponseMsg(e.target.value)}
                  placeholder="Escreva aqui..."
                  className="flex-grow p-8 bg-slate-50 border-2 border-slate-100 rounded-[2.5rem] outline-none focus:border-blue-400 focus:bg-white transition-all min-h-[180px] font-medium text-slate-700 resize-none shadow-inner text-lg"
                />
                <button 
                  onClick={handleSendResponse}
                  disabled={!responseMsg.trim()}
                  className="bg-blue-600 text-white w-20 h-20 rounded-[2rem] hover:bg-blue-700 transition-all disabled:opacity-50 shadow-2xl shadow-blue-200 hover:scale-105 active:scale-95 flex items-center justify-center shrink-0 mb-1"
                >
                  <i className="fas fa-paper-plane text-2xl"></i>
                </button>
               </div>
            </div>
          </div>
        ) : (
          <div className="h-[85vh] lg:h-[90vh] flex flex-col items-center justify-center text-slate-400 p-12 bg-white/40 rounded-[3rem] border-4 border-dashed border-slate-200">
            <div className="w-40 h-40 bg-white rounded-full flex items-center justify-center mb-8 shadow-xl">
              <i className="fas fa-hand-pointer text-6xl text-blue-200 animate-bounce-slow"></i>
            </div>
            <h3 className="text-3xl font-black text-slate-400 font-friendly">Pronto para Ouvir?</h3>
            <p className="font-bold text-slate-400 text-center max-w-sm mt-4 uppercase tracking-[0.2em] text-xs leading-loose">Selecione um relato para analisar. Use o menu ao lado para sincronizar dados com outros aparelhos se necessário.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
