import { useState, useEffect, useRef, FormEvent } from 'react';
import { Film, Search, Settings, Heart, Bookmark, Layers, Tv, X, Check, Globe, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { getTMDBConfig, saveTMDBConfig, clearTMDBConfig } from '../services/tmdb';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onConfigChanged: () => void;
}

export default function Navbar({
  activeTab,
  setActiveTab,
  searchQuery,
  setSearchQuery,
  onConfigChanged,
}: NavbarProps) {
  const [config, setConfig] = useState(getTMDBConfig());
  const [showSettings, setShowSettings] = useState(false);
  const [bearerInput, setBearerInput] = useState(config.token);
  const [keyInput, setKeyInput] = useState(config.apiKey);
  const [savedSuccess, setSavedSuccess] = useState(false);
  
  const settingsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Sync current state on load
    const current = getTMDBConfig();
    setConfig(current);
    setBearerInput(current.token);
    setKeyInput(current.apiKey);
  }, [showSettings]);

  // Click outside to close settings menu
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (settingsRef.current && !settingsRef.current.contains(event.target as Node)) {
        setShowSettings(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    saveTMDBConfig(bearerInput, keyInput);
    setSavedSuccess(true);
    onConfigChanged();
    
    setTimeout(() => {
      setSavedSuccess(false);
      setShowSettings(false);
    }, 1500);
  };

  const handleClear = () => {
    clearTMDBConfig();
    setBearerInput('');
    setKeyInput('');
    onConfigChanged();
    setShowSettings(false);
  };

  const menuTabs = [
    { id: 'explore', label: 'Explorar', icon: Layers },
    { id: 'movies', label: 'Filmes', icon: Film },
    { id: 'series', label: 'Séries', icon: Tv },
    { id: 'watchlist', label: 'Minha Lista', icon: Bookmark },
    { id: 'favorites', label: 'Favoritos', icon: Heart },
  ];

  return (
    <>
      {/* DESKTOP HEADER & GLOBAL WRAPPER */}
      <header className="sticky top-0 z-40 w-full bg-[#0d0f17]/95 backdrop-blur-md border-b border-gray-800/40 px-4 md:px-8 py-3.5 flex items-center justify-between" id="app-desktop-header">
        <div className="flex items-center gap-8 w-full max-w-7xl mx-auto justify-between">
          
          {/* Logo brand */}
          <div className="flex items-center gap-2 cursor-pointer select-none" onClick={() => { setActiveTab('explore'); setSearchQuery(''); }} id="brand-logo">
            <div className="p-2 bg-gradient-to-tr from-indigo-600 to-indigo-500 rounded-xl shadow-md shadow-indigo-600/10">
              <Film className="w-5 h-5 text-white fill-white/10" />
            </div>
            <div>
              <span className="font-extrabold text-lg uppercase tracking-wider text-white">Cine<span className="text-indigo-500 font-black">Guia</span></span>
              <span className="hidden sm:block text-[9px] font-bold text-gray-500 -mt-1 uppercase tracking-widest">filmes e séries</span>
            </div>
          </div>

          {/* Desktop central tabs */}
          <nav className="hidden lg:flex items-center gap-1 bg-gray-900/40 p-1 border border-gray-800/50 rounded-xl" id="desktop-nav-tabs">
            {menuTabs.map((tab) => {
              const TabIcon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`nav-tab-${tab.id}`}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setSearchQuery(''); // reset search when tab changes
                  }}
                  className={`relative flex items-center gap-2 py-1.5 px-4 rounded-lg font-bold text-xs uppercase tracking-wider transition-all select-none ${
                    isActive
                      ? 'text-white'
                      : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/30'
                  }`}
                >
                  <TabIcon className="w-3.5 h-3.5" />
                  {tab.label}
                  {isActive && (
                    <motion.div
                      layoutId="activeTabIndicator"
                      className="absolute inset-0 bg-indigo-600/10 border border-indigo-500/20 rounded-lg -z-10"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right actions: Live Search + Options togglers */}
          <div className="flex items-center gap-3 flex-grow md:flex-grow-0 max-w-md w-full justify-end">
            
            {/* Live Search inputs block */}
            <div className="relative w-full md:w-64 max-w-xs" id="nav-search-wrapper">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                id="search-input-field"
                type="text"
                placeholder="Buscar títulos, tags..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-8 py-1.5 bg-gray-850 hover:bg-gray-800/80 border border-gray-800/40 focus:border-indigo-500/80 rounded-xl text-xs text-gray-100 placeholder-gray-500 focus:outline-none transition-colors"
              />
              {searchQuery && (
                <button
                  id="search-clear-btn"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 hover:bg-zinc-800 rounded-full text-zinc-400 hover:text-white transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Config activator */}
            <div className="relative" ref={settingsRef}>
              <button
                id="tmdb-settings-btn"
                onClick={() => setShowSettings(!showSettings)}
                className={`relative p-2 rounded-xl border transition-all active:scale-95 ${
                  showSettings || config.isConfigured
                    ? 'bg-gray-800 border-gray-700 text-white'
                    : 'bg-[#0d0f17] border-gray-800 text-gray-400 hover:bg-gray-800 hover:text-gray-200'
                }`}
                title="Configurações de Conexão TMDB"
              >
                <Settings className={`w-4 h-4 ${config.isConfigured ? 'text-indigo-500 animate-pulse' : ''}`} />
                {!config.isConfigured && (
                  <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-amber-500 rounded-full" />
                )}
              </button>

              {/* DROPDOWN OVERLAY SETTINGS FOR TMDB CREDENTIALS */}
              <AnimatePresence>
                {showSettings && (
                  <motion.div
                    id="tmdb-settings-dropdown"
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2.5 w-80 sm:w-96 bg-[#0d0f17] border border-gray-800 rounded-2xl shadow-2xl p-5 z-50 text-left"
                  >
                    <div className="flex items-center justify-between border-b border-gray-800 pb-3 mb-4">
                      <div className="flex items-center gap-2">
                        <Globe className="w-4.5 h-4.5 text-indigo-500" />
                        <h3 className="font-bold text-sm text-gray-100 uppercase tracking-tight">API Conexão TMDB</h3>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        config.isConfigured ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                      }`}>
                        {config.isConfigured ? 'API TMDB ATIVA' : 'API NÃO CONFIGURADA'}
                      </span>
                    </div>

                    <form onSubmit={handleSave} className="space-y-4">
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1.5 flex items-center justify-between">
                          <span>Token de Acesso Read (v4 Auth)</span>
                          <span className="text-[9px] text-gray-500 font-normal">Recomendado</span>
                        </label>
                        <textarea
                          id="settings-token-input"
                          rows={2}
                          value={bearerInput}
                          onChange={(e) => {
                            setBearerInput(e.target.value);
                            setKeyInput(''); // prioritize Bearer token
                          }}
                          placeholder="Cole o longo JWT Bearer Token do TMDB aqui..."
                          className="w-full p-2.5 bg-gray-950 border border-gray-800 text-xs text-gray-100 rounded-xl focus:border-indigo-505 focus:outline-none placeholder-gray-600 font-mono resize-none h-16"
                        />
                      </div>

                      <div className="text-center text-gray-500 text-[10px] uppercase font-bold relative py-1">
                        <span className="bg-[#0d0f17] px-3 relative z-10">OU</span>
                        <div className="absolute inset-y-1/2 left-0 right-0 h-[1px] bg-gray-800" />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                          Chave da API v3 (Auth)
                        </label>
                        <input
                          id="settings-key-input"
                          type="password"
                          value={keyInput}
                          onChange={(e) => {
                            setKeyInput(e.target.value);
                            setBearerInput(''); // prioritize traditional API Key
                          }}
                          placeholder="Chave alfanumérica de 32 caracteres..."
                          className="w-full p-2.5 bg-gray-950 border border-gray-800 text-xs text-zinc-100 rounded-xl focus:border-indigo-500 focus:outline-none placeholder-gray-600 font-mono"
                        />
                      </div>

                      {/* Instructions */}
                      <div className="bg-gray-950/40 p-3 rounded-lg border border-gray-850/80 text-[11px] text-gray-400 space-y-1.5 leading-relaxed">
                        <div className="font-bold flex items-center gap-1 text-gray-300">
                          <HelpCircle className="w-3.5 h-3.5 text-indigo-500" />
                          Como obter suas chaves?
                        </div>
                        <p>
                          Acesse <a href="https://www.themoviedb.org/settings/api" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline">themoviedb.org/settings/api</a> (necessário cadastro gratuito) para gerar sua credencial de desenvolvedor instantaneamente.
                        </p>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2.5 pt-2">
                        <button
                          id="btn-settings-clear"
                          type="button"
                          onClick={handleClear}
                          className="flex-1 py-2 px-3 bg-gray-950 hover:bg-gray-800 text-gray-300 hover:text-white rounded-xl text-xs font-bold transition-all border border-gray-800"
                        >
                          Limpar Chaves
                        </button>
                        <button
                          id="btn-settings-save"
                          type="submit"
                          className="flex-1 py-2 px-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1"
                        >
                          {savedSuccess ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              Salvo!
                            </>
                          ) : (
                            'Conectar e Usar'
                          )}
                        </button>
                      </div>
                    </form>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

          </div>
        </div>
      </header>

      {/* MOBILE BOTTOM TAB NAVIGATION BAR */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0d0f17]/95 backdrop-blur-xl border-t border-gray-800 py-2.5 px-4 flex justify-around items-center shadow-[0_-8px_24px_rgba(0,0,0,0.5)]" id="mobile-bottom-tabs">
        {menuTabs.map((tab) => {
          const TabIcon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`nav-tab-mobile-${tab.id}`}
              onClick={() => {
                setActiveTab(tab.id);
                setSearchQuery('');
              }}
              className="flex flex-col items-center gap-1 border-none bg-transparent transition-all active:scale-95 text-center min-w-16 select-none"
            >
              <div className={`p-1 rounded-lg transition-transform ${
                isActive ? 'text-indigo-500 scale-110' : 'text-gray-500'
              }`}>
                <TabIcon className="w-5 h-5" />
              </div>
              <span className={`text-[9px] font-bold tracking-tight uppercase ${
                isActive ? 'text-gray-100 font-extrabold' : 'text-gray-500'
              }`}>
                {tab.label.split(' ')[0]} {/* shortened */}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
