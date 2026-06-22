import { MouseEvent } from 'react';
import { motion } from 'motion/react';
import { Star, Heart, Bookmark, Eye, Tv, Film } from 'lucide-react';
import { MovieOrShow } from '../types';
import { getImageUrl } from '../services/tmdb';

interface MovieCardProps {
  key?: string | number;
  item: MovieOrShow;
  isFavorite: boolean;
  isWatchlisted: boolean;
  onToggleFavorite: (item: MovieOrShow, e: MouseEvent) => void;
  onToggleWatchlist: (item: MovieOrShow, e: MouseEvent) => void;
  onSelect: (item: MovieOrShow) => void;
}

export default function MovieCard({
  item,
  isFavorite,
  isWatchlisted,
  onToggleFavorite,
  onToggleWatchlist,
  onSelect,
}: MovieCardProps) {
  const isMovie = item.media_type === 'movie';
  const displayTitle = isMovie ? item.title : (item.name || item.title);
  const dateStr = isMovie ? item.release_date : item.first_air_date;
  const year = dateStr ? new Date(dateStr).getFullYear() : null;

  // Render score colour
  const getScoreColor = (score: number) => {
    if (score >= 8.0) return 'text-emerald-400 border-emerald-500 bg-emerald-500/10';
    if (score >= 6.5) return 'text-amber-400 border-amber-500 bg-amber-500/10';
    return 'text-rose-400 border-rose-500/30 bg-rose-500/10';
  };

  return (
    <motion.div
      id={`movie-card-${item.id}`}
      layout
      className="group relative flex flex-col bg-[#0e111a] border border-gray-800/40 rounded-xl overflow-hidden cursor-pointer select-none shadow-lg transition-all duration-300 hover:shadow-black/80 hover:border-indigo-500/35"
      onClick={() => onSelect(item)}
      whileHover={{ y: -6, transition: { duration: 0.2 } }}
    >
      {/* Target poster image wrapper */}
      <div className="relative aspect-[2/3] w-full bg-[#070910] overflow-hidden">
        <img
          src={getImageUrl(item.poster_path)}
          alt={displayTitle}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />

        {/* Backdrop overlay for text protection */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0b10] via-transparent to-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
          <button 
            id={`btn-open-quick-${item.id}`}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-zinc-50 hover:bg-white text-zinc-950 font-semibold text-xs rounded-lg transition-colors shadow-lg"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(item);
            }}
          >
            <Eye className="w-3.5 h-3.5" />
            Ver Detalhes
          </button>
        </div>

        {/* Badges top bar */}
        <div className="absolute top-3 inset-x-3 flex items-start justify-between pointer-events-none">
          {/* Media type indicators */}
          <span className="flex items-center gap-1.5 px-2 py-1 bg-black/75 backdrop-blur-md border border-gray-800/60 rounded-md text-[10px] font-semibold uppercase tracking-wider text-zinc-300">
            {isMovie ? <Film className="w-3 h-3 text-indigo-400" /> : <Tv className="w-3 h-3 text-indigo-400" />}
            {isMovie ? 'Filme' : 'Série'}
          </span>

          {/* Quick List Toggles with event propagation stopped */}
          <div className="flex gap-1.5 pointer-events-auto">
            <button
              id={`card-fav-btn-${item.id}`}
              onClick={(e) => onToggleFavorite(item, e)}
              className={`p-1.5 rounded-lg border backdrop-blur-md transition-all active:scale-95 ${
                isFavorite
                  ? 'bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-500/20'
                  : 'bg-black/60 border-gray-800 text-zinc-350 hover:bg-black/90 hover:text-white'
              }`}
              title={isFavorite ? "Remover dos Favoritos" : "Adicionar aos Favoritos"}
            >
              <Heart className={`w-3.5 h-3.5 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
            <button
              id={`card-list-btn-${item.id}`}
              onClick={(e) => onToggleWatchlist(item, e)}
              className={`p-1.5 rounded-lg border backdrop-blur-md transition-all active:scale-95 ${
                isWatchlisted
                  ? 'bg-purple-600 border-purple-500 text-white shadow-md shadow-purple-500/20'
                  : 'bg-black/60 border-gray-800 text-zinc-350 hover:bg-black/90 hover:text-white'
              }`}
              title={isWatchlisted ? "Remover da Minha Lista" : "Adicionar à Minha Lista"}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isWatchlisted ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>

        {/* Vote stars/percentage overlay absolute right-3 bottom-3 on card */}
        {item.vote_average > 0 && (
          <div className={`absolute bottom-3 right-3 px-2 py-0.5 border rounded-md text-[11px] font-bold tracking-tight backdrop-blur-md ${getScoreColor(item.vote_average)}`}>
            {item.vote_average.toFixed(1)}
          </div>
        )}
      </div>

      {/* Info Panel Text */}
      <div className="p-3.5 flex flex-col flex-grow">
        <h3 className="font-semibold text-sm text-gray-150 line-clamp-1 group-hover:text-indigo-400 transition-colors uppercase tracking-tight" title={displayTitle}>
          {displayTitle}
        </h3>
        
        <div className="flex items-center justify-between mt-1 text-xs text-gray-400 font-medium">
          <span>{year || 'Lançamento N/A'}</span>
          <div className="flex items-center gap-1">
            <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
            <span className="text-gray-300 font-semibold">{item.vote_average ? item.vote_average.toFixed(1) : 'N/A'}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
