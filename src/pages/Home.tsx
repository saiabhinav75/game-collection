import React from 'react';
import { Search } from 'lucide-react';
import { games } from '../data/games';
import GameCard from '../components/GameCard';

const Home: React.FC = () => {
  return (
    <div className="min-h-screen pb-20">
      {/* Search Bar for smaller screens */}
      <div className="p-6 md:hidden">
        <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input 
              type="text" 
              placeholder="Search your collection..." 
              className="bg-card w-full pl-10 pr-4 py-2 rounded-full text-sm border border-white/10 focus:outline-none focus:border-accent"
            />
          </div>
      </div>

      {/* Hero Section */}
      <header className="px-6 py-12 max-w-7xl mx-auto">
        <h2 className="text-4xl md:text-5xl font-extrabold mb-4 bg-linear-to-r from-white to-gray-500 bg-clip-text text-transparent">
          Level Up Your Play.
        </h2>
        <p className="text-gray-400 text-lg max-w-2xl">
          Welcome to your personal game vault. A hand-crafted collection of retro-inspired 
          arcade experiences, built with performance and nostalgia in mind.
        </p>
      </header>

      {/* Game Grid */}
      <div className="px-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-xl font-bold">Featured Games</h3>
          <div className="flex gap-2">
            <span className="px-3 py-1 rounded-full bg-accent/10 text-accent text-xs font-semibold">ALL GAMES</span>
            <span className="px-3 py-1 rounded-full bg-white/5 text-gray-400 text-xs font-semibold">ARCADE</span>
            <span className="px-3 py-1 rounded-full bg-white/5 text-gray-400 text-xs font-semibold">CLASSIC</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {games.map(game => (
            <GameCard key={game.id} game={game} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Home;
