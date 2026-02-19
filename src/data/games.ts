import type { Game } from '../types/game';

export const games: Game[] = [
  {
    id: 'chicken-run',
    title: 'Chicken Run',
    description: 'Help the chicken escape the farm! Jump over hay bales and fences in this endless runner.',
    thumbnail: 'https://images.unsplash.com/photo-1569387443122-636293438344?auto=format&fit=crop&w=800&q=80',
    genre: 'Endless Runner',
    rating: 5.0,
  },
  {
    id: 'galaga',
    title: 'Galaga Arcade',
    description: 'Classic space shooter. Defend the galaxy from waves of alien invaders!',
    thumbnail: 'https://images.unsplash.com/photo-1614728263952-84ea256f9679?auto=format&fit=crop&w=800&q=80',
    genre: 'Arcade / Shooter',
    rating: 4.8,
  },
  {
    id: 'snake',
    title: 'Retro Snake',
    description: 'The nostalgic classic. Eat apples, grow longer, and avoid your own tail!',
    thumbnail: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80',
    genre: 'Classic',
    rating: 4.5,
  },
];
