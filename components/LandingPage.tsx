
import React from 'react';
import { Link } from 'react-router-dom';

const LandingPage: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto space-y-16 py-8">
      {/* Hero Section */}
      <section className="text-center space-y-8 animate-fadeIn">
        <div className="inline-block px-4 py-1.5 bg-blue-50 text-blue-600 rounded-full text-xs font-bold uppercase tracking-widest border border-blue-100 mb-2">
          Projeto Doctor's - RH
        </div>
        <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 leading-tight font-friendly">
          Falar <span className="text-orange-500 italic drop-shadow-sm">faz bem</span>, <br />
          ouvir é <span className="text-green-500 underline decoration-green-300 underline-offset-8">fundamental</span>
        </h1>
        <p className="text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
          Sinta-se em casa. Este é o seu espaço seguro para compartilhar vivências, 
          problemas do dia a dia ou ideias para tornar nossa jornada melhor.
        </p>
        <div className="flex flex-col sm:flex-row gap-6 justify-center pt-4">
          <Link 
            to="/new-report" 
            className="group px-10 py-5 bg-gradient-to-r from-orange-400 via-orange-500 to-orange-600 hover:scale-105 text-white rounded-2xl font-bold shadow-xl shadow-orange-200 transition-all duration-300 flex items-center justify-center gap-3"
          >
            <i className="fas fa-comment-dots text-xl group-hover:rotate-12 transition"></i>
            Quero me expressar
          </Link>
          <Link 
            to="/track" 
            className="group px-10 py-5 bg-white border-2 border-blue-200 hover:border-blue-500 hover:scale-105 text-blue-600 rounded-2xl font-bold transition-all duration-300 shadow-lg shadow-blue-50 flex items-center justify-center gap-3"
          >
            <i className="fas fa-search group-hover:scale-110 transition"></i>
            Ver resposta da Ouvidoria
          </Link>
        </div>
      </section>

      {/* Features - More colorful cards */}
      <section className="grid md:grid-cols-3 gap-8">
        <FeatureCard 
          icon="fa-smile-beam" 
          color="bg-green-100 text-green-600"
          borderColor="border-green-200"
          hoverBg="hover:bg-green-50"
          title="Escuta Ativa"
          description="Nossa equipe de ouvidoria está pronta para ouvir cada detalhe com empatia e cuidado."
        />
        <FeatureCard 
          icon="fa-mask" 
          color="bg-orange-100 text-orange-600"
          borderColor="border-orange-200"
          hoverBg="hover:bg-orange-50"
          title="Você no Controle"
          description="Escolha ser identificado ou manter o anonimato total. Sua privacidade é lei."
        />
        <FeatureCard 
          icon="fa-rocket" 
          color="bg-blue-100 text-blue-600"
          borderColor="border-blue-200"
          hoverBg="hover:bg-blue-50"
          title="Evolução Constante"
          description="Cada relato nos ajuda a construir um ambiente de trabalho mais humano."
        />
      </section>

      {/* Interactive Info Banner */}
      <section className="bg-white rounded-[3rem] p-10 md:p-16 text-slate-800 shadow-2xl relative overflow-hidden border border-slate-100">
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-green-400/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-orange-400/10 rounded-full blur-3xl"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-12">
          <div className="flex-grow space-y-6 text-center md:text-left">
            <h2 className="text-4xl font-bold font-friendly">Como cuidamos de você?</h2>
            <p className="text-slate-600 text-lg leading-relaxed">
              O <span className="font-bold text-blue-600">Projeto Doctor's</span> acredita que o diálogo é o melhor remédio. 
              Por isso, criamos este canal com fluxo simplificado:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
              <div className="flex flex-col items-center md:items-start gap-2">
                <div className="w-12 h-12 rounded-2xl bg-orange-500 text-white flex items-center justify-center font-bold text-lg shadow-lg shadow-orange-100">1</div>
                <p className="text-sm font-bold text-slate-700">Você fala o que sente</p>
              </div>
              <div className="flex flex-col items-center md:items-start gap-2">
                <div className="w-12 h-12 rounded-2xl bg-blue-500 text-white flex items-center justify-center font-bold text-lg shadow-lg shadow-blue-100">2</div>
                <p className="text-sm font-bold text-slate-700">Nós analisamos com carinho</p>
              </div>
              <div className="flex flex-col items-center md:items-start gap-2">
                <div className="w-12 h-12 rounded-2xl bg-green-500 text-white flex items-center justify-center font-bold text-lg shadow-lg shadow-green-100">3</div>
                <p className="text-sm font-bold text-slate-700">Buscamos a solução juntos</p>
              </div>
            </div>
          </div>
          <div className="w-56 h-56 bg-gradient-to-tr from-blue-50 via-white to-orange-50 rounded-[2.5rem] flex items-center justify-center shadow-inner shrink-0 rotate-3 border border-slate-50">
             <i className="fas fa-hand-holding-heart text-7xl text-orange-400 animate-bounce-slow"></i>
          </div>
        </div>
      </section>
    </div>
  );
};

const FeatureCard: React.FC<{ icon: string; title: string; description: string; color: string; borderColor: string; hoverBg: string }> = ({ icon, title, description, color, borderColor, hoverBg }) => (
  <div className={`bg-white p-8 rounded-[2rem] shadow-lg border-2 ${borderColor} ${hoverBg} hover:scale-105 transition-all duration-300 group`}>
    <div className={`w-14 h-14 ${color} rounded-2xl flex items-center justify-center mb-6 shadow-inner group-hover:rotate-12 transition-transform`}>
      <i className={`fas ${icon} text-2xl`}></i>
    </div>
    <h3 className="text-2xl font-bold text-slate-800 mb-3 font-friendly">{title}</h3>
    <p className="text-slate-500 leading-relaxed font-medium">{description}</p>
  </div>
);

export default LandingPage;
