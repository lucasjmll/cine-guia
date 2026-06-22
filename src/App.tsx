import { useState, useEffect, MouseEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Film, Tv, Star, Heart, Bookmark, SlidersHorizontal, Flame, 
  TrendingUp, Compass, Award, ExternalLink, RefreshCw, AlertCircle
} from 'lucide-react';
import { MovieOrShow, Genre } from './types';
import { tmdbService, getImageUrl } from './services/tmdb';
import Navbar from './components/Navbar';
import MovieCard from './components/MovieCard';
import DetailModal from './components/DetailModal';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('explore');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchResults, setSearchResults] = useState<MovieOrShow[]>([]);
  
  // Content pools
  const [trending, setTrending] = useState<MovieOrShow[]>([]);
  const [moviesPool, setMoviesPool] = useState<MovieOrShow[]>([]);
  const [showsPool, setShowsPool] = useState<MovieOrShow[]>([]);
  
  // Real-time details state loaders
  const [genres, setGenres] = useState<Genre[]>([]);
  const [selectedGenreId, setSelectedGenreId] = useState<number | null>(null);
  
  // Action state arrays synced with localStorage
  const [favorites, setFavorites] = useState<MovieOrShow[]>(() => {
    const list = localStorage.getItem('library_favorites');
    return list ? JSON.parse(list) : [];
  });
  const [watchlist, setWatchlist] = useState<MovieOrShow[]>(() => {
    const list = localStorage.getItem('library_watchlist');
    return list ? JSON.parse(list) : [];
  });

  // Modal active item
  const [selectedItem, setSelectedItem] = useState<MovieOrShow | null>(null);
  
  // Triggers for context synchronization
  const [configToggle, setConfigToggle] = useState<boolean>(false);
  const [isApiLoading, setIsApiLoading] = useState<boolean>(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // Sync to database lists
  useEffect(() => {
    localStorage.setItem('library_favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('library_watchlist', JSON.stringify(watchlist));
  }, [watchlist]);

  // Load standard catalogs based on TMDB config and active tab
  useEffect(() => {
    let isCurrent = true;
    setIsApiLoading(true);
    setApiError(null);

    const loadCoreData = async () => {
      try {
        // Fetch trending mixed content
        const trendData = await tmdbService.getTrending('all');
        if (!isCurrent) return;
        setTrending(trendData);

        // Fetch movies
        const moviesData = await tmdbService.getTrending('movie');
        if (!isCurrent) return;
        setMoviesPool(moviesData);

        // Fetch serials
        const tvData = await tmdbService.getTrending('tv');
        if (!isCurrent) return;
        setShowsPool(tvData);
        
        // Load initial genres based on layout
        const currentMediaType = activeTab === 'series' ? 'tv' : 'movie';
        const genresList = await tmdbService.getGenres(currentMediaType);
        if (!isCurrent) return;
        setGenres(genresList);
        
      } catch (err: any) {
        console.error('Falha carregando dados do TMDB:', err);
        if (isCurrent) {
          setApiError('Não foi possível obter dados da API TMDB. Configure uma chave de API ou token válido na barra superior e tente novamente.');
        }
      } finally {
        if (isCurrent) {
          setIsApiLoading(false);
        }
      }
    };

    loadCoreData();

    return () => {
      isCurrent = false;
    };
  }, [configToggle, activeTab]);

  // Handle live searches
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    const delayDebounce = setTimeout(() => {
      setIsApiLoading(true);
      tmdbService.search(searchQuery)
        .then((items) => {
          setSearchResults(items);
          setIsApiLoading(false);
        })
        .catch((err) => {
          console.error('Busca falhou:', err);
          setIsApiLoading(false);
        });
    }, 450); // debounce API searches to protect bounds

    return () => clearTimeout(delayDebounce);
  }, [searchQuery, configToggle]);

  // Change of settings callback
  const handleConfigChanged = () => {
    setConfigToggle(prev => !prev);
    setSelectedGenreId(null); // clear category filters
  };

  const handleToggleFavorite = (item: MovieOrShow, e?: MouseEvent) => {
    if (e) e.stopPropagation();
    
    setFavorites(prev => {
      const exists = prev.some(f => f.id === item.id && f.media_type === item.media_type);
      if (exists) {
        return prev.filter(f => !(f.id === item.id && f.media_type === item.media_type));
      } else {
        return [...prev, item];
      }
    });
  };

  const handleToggleWatchlist = (item: MovieOrShow, e?: MouseEvent) => {
    if (e) e.stopPropagation();
    
    setWatchlist(prev => {
      const exists = prev.some(w => w.id === item.id && w.media_type === item.media_type);
      if (exists) {
        return prev.filter(w => !(w.id === item.id && w.media_type === item.media_type));
      } else {
        return [...prev, item];
      }
    });
  };

  // Check states
  const checkIsFavorite = (item: MovieOrShow) => 
    favorites.some(f => f.id === item.id && f.media_type === item.media_type);

  const checkIsWatchlisted = (item: MovieOrShow) => 
    watchlist.some(w => w.id === item.id && w.media_type === item.media_type);

  // Filter pools by genre
  const getFilteredItems = (pool: MovieOrShow[]) => {
    if (!selectedGenreId) return pool;
    return pool.filter(item => item.genre_ids?.includes(selectedGenreId));
  };

  // Choose display list based on active tab
  const getDisplayHeader = () => {
    switch (activeTab) {
      case 'movies': return { title: 'Catálogo de Filmes', desc: 'Filmes aclamados pela crítica e os mais assistidos do momento.' };
      case 'series': return { title: 'Séries e Animes', desc: 'Maratone as séries mais populares de TV e grandes produções de streaming.' };
      case 'watchlist': return { title: 'Minha Lista de Espera', desc: 'Organize o que você planeja assistir a seguir e mude o status quando ver.' };
      case 'favorites': return { title: 'Meus Favoritos', desc: 'Seus filmes e programas favoritos salvos para referência rápida.' };
      default: return { title: 'Recomendações e Tendências', desc: 'O que está sendo assistido no mundo hoje.' };
    }
  };

  const activeHeader = getDisplayHeader();
  // Find a showcase spotlight item for explore tab (trending 1)
  const spotlightItem = trending.length > 0 ? trending[0] : null;

  return (
    <div className="min-h-screen bg-[#0a0b10] text-[#e2e8f0] flex flex-col font-sans pb-28 lg:pb-8 selection:bg-indigo-600 selection:text-white" id="main-application-container">
      {/* Dynamic Header navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onConfigChanged={handleConfigChanged}
      />

      {/* Main viewport area layout */}
      <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 flex-grow flex flex-col gap-8">
        
        {/* Connection status notification in top view */}
        {apiError && (
          <div id="api-error-alert" className="flex items-start gap-4 p-4 bg-amber-500/10 border border-amber-500/20 text-amber-300 rounded-2xl text-xs sm:text-sm animate-fadeIn">
            <AlertCircle className="w-5 h-5 flex-shrink-0 text-amber-500 mt-0.5" />
            <div className="space-y-1">
              <span className="font-extrabold block">Dificuldade com a Conexão Live:</span>
              <p className="leading-relaxed text-[#cbd5e1]">{apiError}</p>
            </div>
          </div>
        )}

        {/* 1. DYNAMIC SEARCH COMPONENT OVERLAY LAYOUT */}
        {searchQuery.trim() ? (
          <div id="search-results-section" className="space-y-6">
            <div className="flex items-center justify-between border-b border-gray-950 pb-3">
              <div>
                <span className="text-xs font-bold text-gray-500 uppercase tracking-widest block">Busca Ativa</span>
                <h2 className="text-2xl font-black uppercase tracking-tight text-white flex items-center gap-2">
                  Resultados para: <span className="text-indigo-400">"{searchQuery}"</span>
                </h2>
              </div>
              <span className="text-xs bg-[#0e111a] px-3 py-1.5 border border-gray-800/40 text-gray-400 rounded-lg font-bold">
                {searchResults.length} {searchResults.length === 1 ? 'resultado' : 'resultados'}
              </span>
            </div>

            {isApiLoading && searchResults.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-gray-500 gap-3">
                <RefreshCw className="w-8 h-8 text-indigo-500 animate-spin" />
                <span className="text-sm font-semibold">Pesquisando na API TMDB...</span>
              </div>
            ) : searchResults.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6" id="search-grid">
                {searchResults.map((item) => (
                  <MovieCard
                    key={`${item.media_type}-${item.id}`}
                    item={item}
                    isFavorite={checkIsFavorite(item)}
                    isWatchlisted={checkIsWatchlisted(item)}
                    onToggleFavorite={handleToggleFavorite}
                    onToggleWatchlist={handleToggleWatchlist}
                    onSelect={setSelectedItem}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-16 bg-[#0e111a]/40 rounded-2xl border border-gray-850 p-8">
                <p className="text-gray-400 text-sm font-medium">Nenhum título ou série foi encontrado no TMDB correspondente.</p>
                <button
                  id="reset-search-prompt"
                  onClick={() => setSearchQuery('')}
                  className="mt-4 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-xs font-bold uppercase rounded-lg text-white"
                >
                  Limpar Busca
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Normal Tab layout Views */
          <div className="space-y-8">
            
            {/* EXPLORE TAB SPOTLIGHT HERO */}
            {activeTab === 'explore' && spotlightItem && (
              <motion.section 
                id="theatre-hero-section"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="relative aspect-auto min-h-[300px] md:min-h-[420px] rounded-2xl overflow-hidden border border-gray-800/40 shadow-2xl flex flex-col justify-end p-6 md:p-12 hover:border-indigo-500/25 transition-colors"
                onClick={() => setSelectedItem(spotlightItem)}
              >
                {/* Wide Backdrop Graphic */}
                <img
                  src={getImageUrl(spotlightItem.backdrop_path || spotlightItem.poster_path, 'backdrop')}
                  alt={spotlightItem.title || spotlightItem.name}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 h-full w-full object-cover opacity-60 sm:opacity-40"
                  loading="eager"
                />
                
                {/* Visual dramatic shadows */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0b10] via-[#0a0b10]/40 to-black/30" />
                
                {/* Info and CTA overlays */}
                <div className="relative z-10 max-w-2xl text-left space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="flex items-center gap-1 px-2.5 py-0.5 bg-indigo-600 rounded text-[9px] font-bold uppercase tracking-wider text-white">
                      Destaque de Hoje
                    </span>
                    <span className="flex items-center gap-1 px-2 py-0.5 bg-black/60 rounded text-[9px] text-gray-300 font-bold uppercase">
                      TMDB POPULARIDADE
                    </span>
                  </div>

                  <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white uppercase drop-shadow-md">
                    {spotlightItem.title || spotlightItem.name}
                  </h1>

                  <p className="text-xs sm:text-sm text-gray-300 line-clamp-3 md:line-clamp-4 leading-relaxed max-w-xl">
                    {spotlightItem.overview}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      id="hero-see-details"
                      className="px-5 py-2.5 bg-white text-zinc-950 text-xs font-bold uppercase tracking-wider rounded-xl transition-transform active:scale-95 flex items-center gap-2 shadow-lg"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedItem(spotlightItem);
                      }}
                    >
                      <Compass className="w-4 h-4 text-indigo-500 shrink-0" />
                      Explorar Detalhes
                    </button>

                    <button
                      id="hero-toggle-watchlist"
                      className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all border ${
                        checkIsWatchlisted(spotlightItem)
                          ? 'bg-purple-600/25 border-purple-500/40 text-purple-400'
                          : 'bg-[#0e111a]/60 hover:bg-gray-800 text-gray-300 border-gray-800'
                      }`}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleWatchlist(spotlightItem);
                      }}
                    >
                      {checkIsWatchlisted(spotlightItem) ? '✓ Na Minha Lista' : '+ Salvar na Lista'}
                    </button>
                  </div>
                </div>
              </motion.section>
            )}

            {/* TAB TITLE VIEWPORT HEADER */}
            <div id="tab-visual-header" className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-gray-950 pb-4 gap-4">
              <div>
                <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest block font-mono">
                  {activeTab === 'explore' ? 'Tendências Globais' : 'Biblioteca Pessoal'}
                </span>
                <h2 className="text-2xl font-black uppercase text-white tracking-tight leading-none mt-1">
                  {activeHeader.title}
                </h2>
                <p className="text-xs text-gray-500 font-medium mt-1.5">{activeHeader.desc}</p>
              </div>

              {/* HORIZONTAL GENRE FILTER SELECTORS FOR CATALOG TABLES */}
              {(activeTab === 'movies' || activeTab === 'series' || activeTab === 'explore') && genres.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 justify-start sm:justify-end" id="genre-filters-row">
                  <span className="text-[10px] uppercase font-bold text-gray-500 mr-1 flex items-center gap-1">
                    <SlidersHorizontal className="w-3 h-3" /> Filtrar:
                  </span>
                  
                  <button
                    id="genre-tab-all"
                    onClick={() => setSelectedGenreId(null)}
                    className={`py-1 px-3 text-[10px] font-bold uppercase tracking-wide rounded-lg transition-colors border ${
                      selectedGenreId === null
                        ? 'bg-indigo-600 border-indigo-500 text-white'
                        : 'bg-gray-900 border-gray-800 text-gray-400 hover:text-gray-250 hover:bg-gray-800'
                    }`}
                  >
                    Todos
                  </button>

                  {genres.slice(0, 7).map((genre) => (
                    <button
                      key={genre.id}
                      id={`genre-tab-${genre.id}`}
                      onClick={() => setSelectedGenreId(genre.id === selectedGenreId ? null : genre.id)}
                      className={`py-1 px-3 text-[10px] font-bold uppercase tracking-wide rounded-lg transition-colors border ${
                        genre.id === selectedGenreId
                          ? 'bg-indigo-600 border-indigo-500 text-white'
                          : 'bg-gray-900 border-gray-800 text-gray-400 hover:text-gray-250 hover:bg-gray-800'
                      }`}
                    >
                      {genre.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* GRID POOLS DISPLAY */}
            <div id="movie-grid-viewport" className="space-y-12">
              
              {/* PRIMARY LAYOUT SWITCHER */}
              {isApiLoading && trending.length === 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
                  {Array.from({ length: 12 }).map((_, index) => (
                    <div key={index} className="flex flex-col bg-[#0e111a] border border-gray-800/40 rounded-xl overflow-hidden animate-pulse">
                      <div className="aspect-[2/3] bg-gray-950" />
                      <div className="p-3.5 space-y-2">
                        <div className="h-4 bg-gray-850 rounded w-4/5" />
                        <div className="h-3.5 bg-gray-850 rounded w-1/3" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <>
                  {/* EXPLORE LANDING VIEW (BENTO SPLITS Trendings -> Movies -> TV Shows) */}
                  {activeTab === 'explore' ? (
                    <div className="space-y-10">
                      
                      {/* Mixed / Trending Section */}
                      <div className="space-y-4">
                        <div className="flex items-center gap-2">
                          <TrendingUp className="w-4 h-4 text-indigo-400" />
                          <h3 className="text-sm font-bold uppercase tracking-wider text-gray-300">Populares em CineGuia</h3>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6">
                          {getFilteredItems(trending).slice(0, 12).map((item) => (
                            <MovieCard
                              key={`t-${item.id}`}
                              item={item}
                              isFavorite={checkIsFavorite(item)}
                              isWatchlisted={checkIsWatchlisted(item)}
                              onToggleFavorite={handleToggleFavorite}
                              onToggleWatchlist={handleToggleWatchlist}
                              onSelect={setSelectedItem}
                            />
                          ))}
                        </div>
                      </div>

                    </div>
                  ) : null}

                  {/* MOVIES TAB VIEW */}
                  {activeTab === 'movies' ? (
                    <div className="space-y-4">
                      {getFilteredItems(moviesPool).length > 0 ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6">
                          {getFilteredItems(moviesPool).map((item) => (
                            <MovieCard
                              key={`m-${item.id}`}
                              item={item}
                              isFavorite={checkIsFavorite(item)}
                              isWatchlisted={checkIsWatchlisted(item)}
                              onToggleFavorite={handleToggleFavorite}
                              onToggleWatchlist={handleToggleWatchlist}
                              onSelect={setSelectedItem}
                            />
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-16 bg-[#0e111a]/30 rounded-2xl border border-gray-800/40">
                          <p className="text-gray-400 text-xs text-center">Nenhum filme disponível na categoria selecionada.</p>
                        </div>
                      )}
                    </div>
                  ) : null}

                  {/* TV SERIES TAB VIEW */}
                  {activeTab === 'series' ? (
                    <div className="space-y-4">
                      {getFilteredItems(showsPool).length > 0 ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6">
                          {getFilteredItems(showsPool).map((item) => (
                            <MovieCard
                              key={`s-${item.id}`}
                              item={item}
                              isFavorite={checkIsFavorite(item)}
                              isWatchlisted={checkIsWatchlisted(item)}
                              onToggleFavorite={handleToggleFavorite}
                              onToggleWatchlist={handleToggleWatchlist}
                              onSelect={setSelectedItem}
                            />
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-16 bg-[#0e111a]/30 rounded-2xl border border-gray-800/40">
                          <p className="text-gray-400 text-xs text-center">Nenhuma série disponível na categoria selecionada.</p>
                        </div>
                      )}
                    </div>
                  ) : null}

                  {/* WATCHLIST SAVE CONTAINER */}
                  {activeTab === 'watchlist' ? (
                    <div>
                      {watchlist.length > 0 ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6">
                          {watchlist.map((item) => (
                            <MovieCard
                              key={`w-${item.id}`}
                              item={item}
                              isFavorite={checkIsFavorite(item)}
                              isWatchlisted={checkIsWatchlisted(item)}
                              onToggleFavorite={handleToggleFavorite}
                              onToggleWatchlist={handleToggleWatchlist}
                              onSelect={setSelectedItem}
                            />
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-20 bg-[#0e111a]/25 border border-dashed border-gray-800/60 rounded-2xl max-w-md mx-auto p-8 space-y-3">
                          <Bookmark className="w-10 h-10 text-indigo-500/60 mx-auto" />
                          <h4 className="text-sm font-bold text-gray-300">Sua lista está vazia</h4>
                          <p className="text-[11px] text-gray-500">Explore o catálogo geral de filmes ou séries e salve títulos interessantes utilizando os botões de atalho ou a visualização detalhada.</p>
                          <button
                            id="empty-list-explore"
                            onClick={() => setActiveTab('explore')}
                            className="mt-2 text-xs py-1.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors font-bold uppercase tracking-wider"
                          >
                            Ir Explorar
                          </button>
                        </div>
                      )}
                    </div>
                  ) : null}

                  {/* FAVORITES PRESETS CONTAINER */}
                  {activeTab === 'favorites' ? (
                    <div>
                      {favorites.length > 0 ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6">
                          {favorites.map((item) => (
                            <MovieCard
                              key={`f-${item.id}`}
                              item={item}
                              isFavorite={checkIsFavorite(item)}
                              isWatchlisted={checkIsWatchlisted(item)}
                              onToggleFavorite={handleToggleFavorite}
                              onToggleWatchlist={handleToggleWatchlist}
                              onSelect={setSelectedItem}
                            />
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-20 bg-[#0e111a]/25 border border-dashed border-gray-800/60 rounded-2xl max-w-md mx-auto p-8 space-y-3">
                          <Heart className="w-10 h-10 text-indigo-500/60 mx-auto" />
                          <h4 className="text-sm font-bold text-gray-300">Nenhum favorito salvo</h4>
                          <p className="text-[11px] text-gray-500">Favoritando seus filmes e séries mais queridos eles ficarão agrupados permanentemente no seu navegador local de forma segura.</p>
                          <button
                            id="empty-fav-explore"
                            onClick={() => setActiveTab('explore')}
                            className="mt-2 text-xs py-1.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors font-bold uppercase tracking-wider"
                          >
                            Ir Explorar
                          </button>
                        </div>
                      )}
                    </div>
                  ) : null}
                </>
              )}

            </div>
          </div>
        )}

      </main>

      {/* RENDER FULL DETAILED MODAL PORTAL */}
      <AnimatePresence>
        {selectedItem && (
          <DetailModal
            item={selectedItem}
            isOpen={selectedItem !== null}
            onClose={() => setSelectedItem(null)}
            isFavorite={checkIsFavorite(selectedItem)}
            isWatchlisted={checkIsWatchlisted(selectedItem)}
            onToggleFavorite={handleToggleFavorite}
            onToggleWatchlist={handleToggleWatchlist}
          />
        )}
      </AnimatePresence>

      {/* Cinema ambiance foot credentials */}
      <footer className="mt-20 border-t border-gray-800/40 pt-6 pb-20 lg:pb-6 text-center text-xs text-gray-500 max-w-7xl mx-auto w-full px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <span>&copy; {new Date().getFullYear()} CineGuia. Todos os direitos reservados.</span>
        <div className="flex items-center gap-1">
          <span>Desenvolvido em conformidade com as diretrizes do</span>
          <a href="https://www.themoviedb.org" target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:text-indigo-300 flex items-center gap-0.5">
            TMDB <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </footer>
    </div>
  );
}
