import React from 'react';
import { Star, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Game } from '../types/game';

interface GameCardProps {
  game: Game;
}

const GameCard: React.FC<GameCardProps> = ({ game }) => {
  return (
    <Link to={game.id ? `/play/${game.id}` : '#'} className="bg-card rounded-xl overflow-hidden hover:scale-[1.02] transition-transform duration-300 border border-white/10 group block">
      <div className="relative h-48 overflow-hidden">
        <img 
          src={game.thumbnail} 
          alt={game.title} 
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
          <div className="bg-accent p-4 rounded-full shadow-lg">
            <Play fill="white" className="text-white w-6 h-6" />
          </div>
        </div>
      </div>
      <div className="p-5">
        <div className="flex justify-between items-start mb-2">
          <span className="text-xs font-semibold text-accent uppercase tracking-wider">{game.genre}</span>
          <div className="flex items-center text-yellow-400 gap-1">
            <Star size={14} fill="currentColor" />
            <span className="text-sm font-medium">{game.rating}</span>
          </div>
        </div>
        <h3 className="text-xl font-bold mb-2 group-hover:text-accent transition-colors">{game.title}</h3>
        <p className="text-gray-400 text-sm line-clamp-2">{game.description}</p>
      </div>
    </Link>
  );
};

export default GameCard;
