
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Report, ReportCategory, ReportStatus } from '../types';
import { analyzeReport } from '../services/geminiService';

interface ReportFormProps {
  onSubmit: (report: Report) => void;
}

const DEPARTMENTS = [
  'Não identificar', 'ADM', 'ASO', 'Atendimento', 'Comercial', 'Digital', 
  'Financeiro', 'Fonoaudiologia', 'Limpeza e Conservação', 'RH', 'Técnico'
];

const ReportForm: React.FC<ReportFormProps> = ({ onSubmit }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: ReportCategory.OTHER,
    isAnonymous: true,
    userName: '',
    userEmail: '',
    userDepartment: '',
  });

  const generateTrackingCode = () => {
    return Math.random().toString(36).substring(2, 10).toUpperCase();
  };

  const saveToMyCodes = (code: string) => {
    const saved = localStorage.getItem('voxinterna_my_codes');
    const codes = saved ? JSON.parse(saved) : [];
    if (!codes.includes(code)) {
      localStorage.setItem('voxinterna_my_codes', JSON.stringify([code, ...codes]));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // AI Analysis (background)
    const analysis = await analyzeReport(formData.title, formData.description);

    const trackingCode = generateTrackingCode();
    const newReport: Report = {
      id: Date.now().toString(),
      trackingCode: trackingCode,
      title: formData.title,
      description: formData.description,
      category: formData.category,
      isAnonymous: formData.isAnonymous,
      userName: formData.isAnonymous ? undefined : formData.userName,
      userEmail: formData.isAnonymous ? undefined : formData.userEmail,
      userDepartment: formData.userDepartment, // Agora sempre enviado
      status: ReportStatus.PENDING,
      createdAt: Date.now(),
      messages: [],
      aiAnalysis: analysis ? JSON.stringify(analysis) : undefined
    };

    onSubmit(newReport);
    saveToMyCodes(trackingCode);
    setLoading(false);
    setSubmittedCode(trackingCode);
  };

  const copyToClipboard = () => {
    if (submittedCode) {
      navigator.clipboard.writeText(submittedCode);
      alert('Código copiado para a área de transferência!');
    }
  };

  if (submittedCode) {
    return (
      <div className="max-w-2xl mx-auto py-12 animate-fadeIn">
        <div className="bg-white rounded-[3rem] shadow-2xl p-10 text-center border-4 border-green-400 space-y-8 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-green-400 via-blue-500 to-orange-500"></div>
          
          <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto shadow-inner mb-4">
            <i className="fas fa-check text-4xl"></i>
          </div>

          <div className="space-y-2">
            <h2 className="text-4xl font-extrabold text-slate-900 font-friendly">Relato Enviado!</h2>
            <p className="text-lg text-slate-500 font-medium">Agradecemos sua confiança e transparência.</p>
          </div>

          <div className="bg-slate-50 rounded-3xl p-8 border-2 border-dashed border-slate-200 space-y-4">
            <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Seu código de acompanhamento:</p>
            <div className="flex items-center justify-center gap-4">
              <span className="text-5xl font-mono font-black text-blue-600 tracking-tighter select-all">{submittedCode}</span>
              <button 
                onClick={copyToClipboard}
                className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 transition flex items-center justify-center shadow-sm"
                title="Copiar código"
              >
                <i className="fas fa-copy"></i>
              </button>
            </div>
          </div>

          <div className="bg-orange-50 p-6 rounded-2xl border border-orange-100 text-orange-700 text-sm leading-relaxed text-center">
            <i className="fas fa-info-circle mr-2"></i>
            Este código foi salvo automaticamente na sua aba <strong>"Meus Relatos"</strong> neste navegador.
          </div>

          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <Link 
              to="/track" 
              className="flex-1 py-4 bg-green-500 hover:bg-green-600 text-white font-bold rounded-2xl shadow-lg shadow-green-100 transition transform hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
            >
              <i className="fas fa-search"></i>
              Ver Resposta Agora
            </Link>
            <Link 
              to="/my-reports" 
              className="flex-1 py-4 bg-white border-2 border-blue-200 text-blue-600 font-bold rounded-2xl hover:border-blue-400 transition transform hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
            >
              <i className="fas fa-list-ul"></i>
              Meus Relatos
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-4">
      <div className="bg-white rounded-[2.5rem] shadow-2xl overflow-hidden border border-orange-100">
        <div className="bg-gradient-to-r from-green-500 via-blue-500 to-orange-400 p-8 text-white text-center">
          <h2 className="text-3xl font-bold font-friendly">Conte para a gente</h2>
          <p className="opacity-90 font-medium">Sua mensagem vai direto para o coração do nosso RH.</p>
        </div>

        <form onSubmit={handleSubmit} className="p-10 space-y-8">
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Categoria</label>
                <select 
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value as ReportCategory})}
                  className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-orange-400 transition font-medium"
                  required
                >
                  {Object.values(ReportCategory).map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Seu Departamento</label>
                <select 
                  value={formData.userDepartment}
                  onChange={(e) => setFormData({...formData, userDepartment: e.target.value})}
                  className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-orange-400 transition font-medium"
                  required
                >
                  <option value="">Selecione...</option>
                  {DEPARTMENTS.map(dept => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">Um título para o seu relato</label>
              <input 
                type="text"
                placeholder="Ex: Sugestão para o café da manhã"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-orange-400 transition font-medium"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">O que está acontecendo?</label>
              <textarea 
                rows={6}
                placeholder="Fique à vontade para escrever... estamos aqui por você."
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-orange-400 transition resize-none font-medium"
                required
              />
            </div>
          </div>

          <div className="p-6 bg-blue-50 rounded-3xl border-2 border-blue-100 space-y-4 shadow-inner">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-bold text-blue-800">Deseja se identificar?</h4>
                <p className="text-xs text-blue-600 font-medium">Você pode escolher falar anonimamente.</p>
              </div>
              <button 
                type="button"
                onClick={() => setFormData({...formData, isAnonymous: !formData.isAnonymous})}
                className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors ${formData.isAnonymous ? 'bg-slate-300' : 'bg-green-500'}`}
              >
                <span className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${formData.isAnonymous ? 'translate-x-1' : 'translate-x-7 shadow-lg'}`} />
              </button>
            </div>

            {!formData.isAnonymous && (
              <div className="space-y-4 animate-scaleUp">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-blue-700 mb-1">Seu Nome</label>
                    <input 
                      type="text" 
                      value={formData.userName}
                      onChange={(e) => setFormData({...formData, userName: e.target.value})}
                      className="w-full p-3 bg-white border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-400 outline-none font-medium"
                      placeholder="Como te chamamos?"
                      required={!formData.isAnonymous}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-blue-700 mb-1">E-mail para Contato</label>
                    <input 
                      type="email" 
                      value={formData.userEmail}
                      onChange={(e) => setFormData({...formData, userEmail: e.target.value})}
                      className="w-full p-3 bg-white border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-400 outline-none font-medium"
                      placeholder="ex@empresa.com"
                      required={!formData.isAnonymous}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          <button 
            type="submit"
            disabled={loading}
            className={`w-full py-5 ${loading ? 'bg-slate-300' : 'bg-gradient-to-r from-orange-400 via-orange-500 to-orange-600 hover:scale-[1.02]'} text-white font-extrabold rounded-2xl shadow-xl shadow-orange-100 transition-all active:scale-95 flex items-center justify-center gap-3`}
          >
            {loading ? (
              <>
                <i className="fas fa-heart animate-pulse"></i>
                Enviando com carinho...
              </>
            ) : (
              <>
                <i className="fas fa-paper-plane"></i>
                Enviar Mensagem
              </>
            )}
          </button>
          
          <p className="text-center text-xs text-slate-400 font-medium">
            <i className="fas fa-user-shield mr-1 text-blue-400"></i> 
            Sua segurança e privacidade são nossa prioridade total.
          </p>
        </form>
      </div>
    </div>
  );
};

export default ReportForm;
