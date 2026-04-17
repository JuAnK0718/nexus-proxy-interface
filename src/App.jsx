import { useState, useEffect } from 'react';
import axios from 'axios';
import { Send, User, Cpu, Zap, CreditCard, ShieldCheck, Sparkles } from 'lucide-react';

const API_BASE_URL = 'https://nexus-proxy-api-production.up.railway.app/api/v1';
const TEST_USER = 'testuser';

const AI_RESPONSES = [
  "He analizado tu mensaje. Los protocolos de Nexus sugieren que esta es la ruta óptima de acción.",
  "Procesamiento completado. He verificado la integridad de los datos en mi núcleo central.",
  "Interesante consulta. He ajustado mis algoritmos para darte una perspectiva técnica precisa.",
  "Acceso a la base de conocimiento Nexus concedido. ¿Deseas explorar más este tema?",
  "La respuesta ha sido generada tras pasar por el filtro de seguridad de tu plan actual.",
  "Análisis de patrones finalizado. Nexus Proxy está listo para tu siguiente instrucción.",
  "He optimizado mi motor de respuesta para atender tu solicitud con prioridad."
];

function App() {
  const [userData, setUserData] = useState(null);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showPlans, setShowPlans] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const fetchUserData = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/users/${TEST_USER}`);
      setUserData(response.data);
    } catch (error) { console.error(error); }
  };

  useEffect(() => { fetchUserData(); }, []);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg = { id: Date.now(), text: input, role: 'user' };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      await new Promise(r => setTimeout(r, 900));
      await axios.post(`${API_BASE_URL}/ai/generate`, { text: input }, { headers: { 'X-User-ID': TEST_USER } });
      
      const finalResponse = AI_RESPONSES[Math.floor(Math.random() * AI_RESPONSES.length)];
      setMessages(prev => [...prev, { id: Date.now()+1, text: finalResponse, role: 'assistant' }]);
      fetchUserData();
    } catch (error) {
      setMessages(prev => [...prev, { id: Date.now()+1, text: "🛑 Límite de sistema alcanzado. Nexus requiere un Upgrade de Plan.", role: 'error' }]);
    } finally { setIsLoading(false); }
  };

  const handleActivatePlan = async () => {
    setIsProcessing(true);
    try {
      const response = await axios.put(`${API_BASE_URL}/users/${TEST_USER}/upgrade`);
      if (response.status === 200) {
        setTimeout(() => {
          setUserData(response.data);
          setIsProcessing(false);
          setShowPlans(false);
          setMessages(prev => [...prev, { 
            id: Date.now(), 
            text: "✨ ¡NEXUS_UPGRADE! Tu cuenta ahora opera en Nivel PRO.", 
            role: 'assistant' 
          }]);
        }, 2000);
      }
    } catch (error) {
      setIsProcessing(false);
      alert("Error de conexión con el Backend.");
    }
  };

  if (!userData) return <div className="h-screen bg-[#0d1117] text-cyan-400 flex items-center justify-center font-mono">CONNECTING_CORE...</div>;

  const currentLimit = userData.planType === 'PRO' ? 100 : 10;

  return (
    <div className="flex h-screen bg-[#0d1117] text-gray-200 font-sans overflow-hidden">
      {/* Sidebar */}
      <div className="w-72 bg-[#161b22] p-5 flex flex-col border-r border-white/5 shrink-0">
        <div className="flex items-center gap-3 mb-8 px-2">
          <div className="bg-cyan-500 p-2 rounded-lg shadow-[0_0_10px_cyan]">
            <Cpu size={22} className="text-black" />
          </div>
          <h1 className="text-lg font-bold text-white tracking-tight italic">NEXUS <span className="text-cyan-400">CORE</span></h1>
        </div>

        <button onClick={() => setMessages([])} className="mb-6 border border-cyan-500/20 bg-cyan-500/5 rounded-xl p-3 hover:bg-cyan-500/10 transition-all text-[10px] font-bold text-cyan-400 flex items-center justify-center gap-2">
          <Sparkles size={14}/> NUEVA SECUENCIA
        </button>

        <div className="mt-auto space-y-4">
          <div className="bg-[#21262d] p-4 rounded-2xl border border-white/5">
            <div className="flex justify-between items-center mb-2">
              <span className="text-[10px] font-black text-gray-400 uppercase">Plan: {userData.planType}</span>
              <span className="text-[10px] font-mono text-cyan-400 font-bold">{userData.requestsUsed} / {currentLimit}</span>
            </div>
            <div className="h-1.5 w-full bg-black/40 rounded-full overflow-hidden">
              <div 
                className={`h-full transition-all duration-700 ${userData.requestsUsed >= (currentLimit * 0.9) ? 'bg-red-500 shadow-[0_0_8px_red]' : 'bg-cyan-500 shadow-[0_0_8px_cyan]'}`} 
                style={{ width: `${(userData.requestsUsed / currentLimit) * 100}%` }}
              ></div>
            </div>
          </div>
          
          {userData.planType === 'FREE' && (
            <button onClick={() => setShowPlans(true)} className="w-full py-3 bg-white text-black rounded-xl font-bold text-xs hover:bg-gray-200 transition-all">
              MEJORAR PLAN
            </button>
          )}

          <div className="flex items-center gap-3 p-3 bg-white/5 rounded-xl border border-white/5">
             <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-xs font-bold text-white uppercase">{userData.username.substring(0,2)}</div>
             <span className="text-xs font-bold text-gray-300">{userData.username}</span>
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col min-w-0 bg-[#0d1117]">
        <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 max-w-4xl mx-auto w-full">
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center opacity-20">
              <Zap size={60} className="text-cyan-400 mb-2"/>
              <p className="font-mono text-xs tracking-widest uppercase">Awaiting_Command</p>
            </div>
          )}
          
          {messages.map((msg) => (
            <div key={msg.id} className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[75%] p-4 rounded-2xl text-sm leading-relaxed shadow-xl ${
                msg.role === 'user' ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-[#1c2128] border border-white/10 text-gray-200 rounded-tl-none'
              }`}>
                {msg.role === 'assistant' && <p className="text-[9px] font-black text-cyan-400 mb-1 tracking-widest uppercase">Nexus_AI</p>}
                {msg.text}
              </div>
            </div>
          ))}
        </div>

        {/* INPUT CORREGIDO - SIN BUGEOS */}
        <div className="p-6 bg-[#0d1117]">
          <form onSubmit={handleSend} className="max-w-3xl mx-auto relative flex items-center">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Escribe un comando a Nexus..."
              className="w-full bg-[#1c2128] border border-white/10 rounded-2xl py-5 px-6 pr-24 focus:outline-none focus:border-cyan-500/50 transition-all text-sm text-white shadow-2xl"
            />
            <div className="absolute right-2.5">
              <button 
                type="submit" 
                className="p-3 rounded-xl bg-cyan-500 text-black hover:bg-cyan-400 transition-all disabled:opacity-30 shadow-lg"
                disabled={!input.trim() || isLoading}
              >
                <Send size={18}/>
              </button>
            </div>
          </form>
          <p className="text-[9px] text-center text-gray-600 mt-4 font-mono tracking-widest uppercase">Gateway_Nexus_Active</p>
        </div>

        {/* Modal de Pago Profesional */}
        {showPlans && (
          <div className="absolute inset-0 bg-black/90 backdrop-blur-md flex items-center justify-center z-50 p-6">
            <div className="bg-[#1c2128] rounded-3xl p-8 max-w-sm w-full border border-white/10 shadow-2xl relative">
              <button onClick={() => setShowPlans(false)} className="absolute top-4 right-4 text-gray-500 hover:text-white" disabled={isProcessing}>✕</button>
              <div className="text-center mb-6">
                <ShieldCheck size={32} className="mx-auto text-cyan-400 mb-2"/>
                <h3 className="font-bold text-xl text-white">NEXUS PLUS</h3>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest">Upgrade de Protocolos</p>
              </div>

              {/* Tarjeta Visual */}
              <div className="h-44 w-full bg-gradient-to-br from-blue-700 to-cyan-600 rounded-2xl p-5 shadow-2xl mb-6 border border-white/10">
                <div className="flex justify-between items-start">
                   <div className="w-10 h-7 bg-yellow-400/80 rounded-md"></div>
                   <span className="text-white italic font-black text-sm">VISA</span>
                </div>
                <div className="mt-6">
                  <p className="text-lg font-mono tracking-widest text-white">4242 4242 4242 4242</p>
                </div>
                <div className="flex justify-between mt-6 text-[9px] uppercase font-bold text-white/70">
                  <div><p className="opacity-50 text-[7px]">Titular</p><p>{userData.username}</p></div>
                  <div className="text-right"><p className="opacity-50 text-[7px]">Expira</p><p>12/28</p></div>
                </div>
              </div>

              <div className="bg-cyan-500/10 border border-cyan-500/20 p-4 rounded-xl flex justify-between items-center mb-6">
                <span className="text-xs font-bold text-white">PLAN PRO</span>
                <span className="font-black text-white">$20.00</span>
              </div>
              
              <button 
                onClick={handleActivatePlan} 
                disabled={isProcessing}
                className="w-full bg-white text-black py-4 rounded-xl font-bold text-sm hover:bg-gray-200 transition-all flex items-center justify-center gap-3"
              >
                {isProcessing ? <><div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin"></div>PROCESANDO...</> : "ACTIVAR AHORA"}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;