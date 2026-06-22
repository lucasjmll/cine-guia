import { useEffect, useState, MouseEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Star, Heart, Bookmark, Clock, Flame, Film, User, Hash, AlertTriangle, Calendar, Layers } from 'lucide-react';
import { MovieOrShow } from '../types';
import { tmdbService, getImageUrl } from '../services/tmdb';

interface DetailModalProps {
  item: MovieOrShow;
  isOpen: boolean;
  onClose: () => void;
  isFavorite: boolean;
  isWatchlisted: boolean;
  onToggleFavorite: (item: MovieOrShow) => void;
  onToggleWatchlist: (item: MovieOrShow) => void;
}

export default function DetailModal({
  item,
  isOpen,
  onClose,
  isFavorite,
  isWatchlisted,
  onToggleFavorite,
  onToggleWatchlist,
}: DetailModalProps) {
  const [details, setDetails] = useState<MovieOrShow | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isMovie = item.media_type === 'movie';
  const displayTitle = isMovie ? item.title : (item.name || item.title);

  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    setIsLoading(true);
    setError(null);

    tmdbService.getDetails(item.id, item.media_type)
      .then((data) => {
        if (isMounted) {
          setDetails(data);
          setIsLoading(false);
        }
      })
      .catch((err) => {
        console.error('Erro buscando dados adicionais:', err);
        if (isMounted) {
          // Fallback to current item passed in props so user still has basic view
          setDetails(item);
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [item, isOpen]);

  // Lock body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const currentData = details || item;
  const dateStr = isMovie ? currentData.release_date : currentData.first_air_date;
  const launchDate = dateStr ? new Date(dateStr).toLocaleDateString('pt-BR', { year: 'numeric', month: 'long', day: 'numeric' }) : null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-0 sm:p-4 md:p-6" id="detail-modal-root">
        {/* Backdrop overlay */}
        <motion.div
          id="detail-modal-bg"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-[#07080d]/95 backdrop-blur-md"
          onClick={onClose}
        />

        {/* Modal Sheet panel */}
        <motion.div
          id="detail-modal-card"
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ type: 'spring', damping: 25, stiffness: 240 }}
          className="relative w-full max-w-4xl h-full sm:h-auto max-h-[100vh] sm:max-h-[90vh] bg-[#0a0b10] border border-gray-800/40 text-gray-100 sm:rounded-2xl overflow-y-auto shadow-2xl z-10 flex flex-col scrollbar-thin scrollbar-thumb-gray-800"
        >
          {/* Top cover Backdrop banner height */}
          <div className="relative w-full aspect-[16/9] sm:aspect-[21/9] bg-[#070910] flex-shrink-0">
            <img
              src={getImageUrl(currentData.backdrop_path || currentData.poster_path, 'backdrop')}
              alt={displayTitle}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-45 sm:opacity-30 mask-gradient"
            />
            {/* Ambient mask gradient shade bottom */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0b10] via-[#0a0b10]/30 to-black/40" />

            {/* floating absolute controls */}
            <button
              id="detail-modal-close"
              className="absolute top-4 right-4 p-2 bg-black/60 hover:bg-black/90 text-gray-300 hover:text-white rounded-full transition-colors backdrop-blur-md border border-gray-800 z-20 outline-none focus:ring-2 focus:ring-indigo-500"
              onClick={onClose}
              aria-label="Voltar para a biblioteca"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Title & metadata floated at bottom on cover bar */}
            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 flex flex-col justify-end">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-indigo-600 rounded text-[10px] font-bold uppercase tracking-wider text-white w-fit mb-3">
                {isMovie ? 'Filme' : 'Série de TV'}
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold uppercase tracking-tight text-white drop-shadow-md">
                {displayTitle}
              </h2>
              {currentData.tagline && (
                <p className="text-gray-300 italic text-sm mt-1.5 drop-shadow">
                  "{currentData.tagline}"
                </p>
              )}
            </div>
          </div>

          {/* Core Body details layout splits */}
          <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-8 flex-grow">
            {/* Left side, static poster projection details */}
            <div className="md:col-span-4 hidden md:flex flex-col gap-4">
              <div className="relative aspect-[2/3] w-full rounded-xl bg-gray-950 overflow-hidden shadow-xl border border-gray-800/40">
                <img
                  src={getImageUrl(currentData.poster_path)}
                  alt={displayTitle}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>

              {/* Technical small lists */}
              <div className="bg-gray-950/40 p-4 border border-gray-800/30 rounded-xl space-y-3.5 text-xs">
                {currentData.vote_average > 0 && (
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Classificação Geral</span>
                    <span id="detail-score-stat" className="font-bold text-gray-100 flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                      {currentData.vote_average.toFixed(1)} <span className="text-[10px] font-normal text-gray-500">({currentData.vote_count})</span>
                    </span>
                  </div>
                )}

                <div className="flex justify-between items-center">
                  <span className="text-zinc-400">Popularidade TMDB</span>
                  <span id="detail-pop-stat" className="font-bold text-zinc-100 flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-orange-500" />
                    {currentData.popularity.toFixed(0)} pts
                  </span>
                </div>

                {isMovie && currentData.runtime ? (
                  <div className="flex justify-between items-center">
                    <span className="text-zinc-400">Duração</span>
                    <span className="font-bold text-zinc-100 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-zinc-400" />
                      {currentData.runtime} minutos
                    </span>
                  </div>
                ) : !isMovie && (currentData.number_of_seasons || currentData.number_of_episodes) ? (
                  <>
                    {currentData.number_of_seasons && (
                      <div className="flex justify-between items-center">
                        <span className="text-zinc-400">Temporadas</span>
                        <span className="font-bold text-zinc-100">{currentData.number_of_seasons}</span>
                      </div>
                    )}
                    {currentData.number_of_episodes && (
                      <div className="flex justify-between items-center">
                        <span className="text-zinc-400">Total de Episódios</span>
                        <span className="font-bold text-zinc-100">{currentData.number_of_episodes}</span>
                      </div>
                    )}
                  </>
                ) : null}
              </div>
            </div>

            {/* Right side, dynamic info, cast & actions */}
            <div className="md:col-span-8 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                {/* Loader status notification */}
                {isLoading && (
                  <div className="bg-[#070910] p-2.5 border border-gray-800/40 rounded-lg flex items-center gap-2.5 text-xs text-gray-400 animate-pulse">
                    <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-ping" />
                    Carregando detalhes estendidos do servidor real em tempo real...
                  </div>
                )}

                {/* Mobile indicators */}
                <div className="grid grid-cols-2 gap-3.5 md:hidden text-xs bg-[#070910] p-3 rounded-lg border border-gray-800/40">
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                    <div>
                      <span className="block text-[10px] text-gray-400">Nota</span>
                      <span className="font-bold text-gray-100">{currentData.vote_average ? `${currentData.vote_average.toFixed(1)}` : 'N/A'}</span>
                    </div>
                  </div>
                  {isMovie && currentData.runtime && (
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-gray-400" />
                      <div>
                        <span className="block text-[10px] text-gray-400">Duração</span>
                        <span className="font-bold text-gray-100">{currentData.runtime}m</span>
                      </div>
                    </div>
                  )}
                  {!isMovie && currentData.number_of_seasons && (
                    <div className="flex items-center gap-2">
                      <Layers className="w-4 h-4 text-indigo-400" />
                      <div>
                        <span className="block text-[10px] text-gray-400">Temporadas</span>
                        <span className="font-bold text-gray-100">{currentData.number_of_seasons} temp</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Genres Pills list */}
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  <span className="text-xs text-gray-400 uppercase tracking-wider self-center mr-1">Gêneros:</span>
                  {currentData.genre_ids && currentData.genre_ids.length > 0 ? (
                    currentData.genre_ids.map(gid => {
                      const resolvedLabel = currentData.genres?.find(genre => genre.id === gid)?.name;
                      
                      return (
                        <span key={gid} className="px-3 py-1 bg-gray-900 border border-gray-800 hover:bg-gray-800 text-gray-200 rounded-full text-xs font-semibold uppercase tracking-wider">
                          {resolvedLabel || `Categoria ${gid}`}
                        </span>
                      );
                    })
                  ) : (
                    <span className="text-gray-500 text-xs font-medium">Não catalogados</span>
                  )}
                </div>

                {/* Overview */}
                <div className="space-y-2">
                  <h3 className="text-xs uppercase tracking-wider text-gray-400 font-bold">Sinopse</h3>
                  <p className="text-gray-200 leading-relaxed text-sm md:text-base">
                    {currentData.overview || 'Nenhuma sinopse disponível para este título.'}
                  </p>
                </div>

                {/* Technical credits split (Director, Creators, Cast) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-gray-800/40 pt-4 text-sm mt-4">
                  {/* Directors or creators */}
                  {isMovie && currentData.director && (
                    <div>
                      <span className="block text-xs text-gray-400 font-bold uppercase tracking-wider">Direção</span>
                      <span className="text-gray-250 font-medium">{currentData.director}</span>
                    </div>
                  )}
                  {!isMovie && currentData.created_by && currentData.created_by.length > 0 && (
                    <div>
                      <span className="block text-xs text-gray-400 font-bold uppercase tracking-wider">Criadores</span>
                      <span className="text-gray-250 font-medium">{currentData.created_by.join(', ')}</span>
                    </div>
                  )}

                  {/* Launch Dates */}
                  {launchDate && (
                    <div>
                      <span className="block text-xs text-gray-400 font-bold uppercase tracking-wider">Lançamento</span>
                      <span className="text-gray-250 font-medium flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-gray-450" />
                        {launchDate}
                      </span>
                    </div>
                  )}
                </div>

                {/* Elenco (Cast) list */}
                {currentData.cast && currentData.cast.length > 0 && (
                  <div className="border-t border-gray-800/40 pt-4 pb-2">
                    <span className="block text-xs text-gray-400 font-bold uppercase tracking-wider mb-2">Principais Atores</span>
                    <div className="flex flex-wrap gap-2">
                      {currentData.cast.map((actor, index) => (
                        <span key={index} className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#0d0f17] border border-gray-800 text-xs text-gray-300 rounded-lg">
                          <User className="w-3 h-3 text-indigo-400" />
                          {actor}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Action buttons list */}
              <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-gray-800/40">
                <button
                  id="modal-toggle-fav"
                  className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold uppercase tracking-wider text-xs transition-all active:scale-95 border ${
                    isFavorite
                      ? 'bg-indigo-600 hover:bg-indigo-700 text-white border-indigo-600 shadow-md shadow-indigo-600/15'
                      : 'bg-[#0d0f17] hover:bg-gray-800 text-gray-300 border-gray-800 hover:text-white'
                  }`}
                  onClick={() => onToggleFavorite(currentData)}
                >
                  <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
                  {isFavorite ? 'Remover dos Favoritos' : 'Salvar nos Favoritos'}
                </button>

                <button
                  id="modal-toggle-list"
                  className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-bold uppercase tracking-wider text-xs transition-all active:scale-95 border ${
                    isWatchlisted
                      ? 'bg-purple-600 hover:bg-purple-700 text-white border-purple-600 shadow-md shadow-purple-600/15'
                      : 'bg-[#0d0f17] hover:bg-gray-800 text-gray-300 border-gray-800 hover:text-white'
                  }`}
                  onClick={() => onToggleWatchlist(currentData)}
                >
                  <Bookmark className={`w-4 h-4 ${isWatchlisted ? 'fill-current' : ''}`} />
                  {isWatchlisted ? 'Remover da Minha Lista' : 'Adicionar à Minha Lista'}
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
