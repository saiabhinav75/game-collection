// src/games/ChickenRun/ChickenRunGame.tsx
import React, { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { GameScene } from './GameScene';
// @ts-ignore
import chickenAsset from '../../assets/chicken-run/chicken.png';

const ChickenRunGame: React.FC = () => {
  const gameContainer = useRef<HTMLDivElement>(null);
  const gameInstance = useRef<Phaser.Game | null>(null);

  useEffect(() => {
    if (gameContainer.current && !gameInstance.current) {
      const config: Phaser.Types.Core.GameConfig = {
        type: Phaser.AUTO,
        width: 800,
        height: 600,
        parent: gameContainer.current,
        physics: {
          default: 'arcade',
          arcade: {
            gravity: { y: 1000, x:0 },
            debug: false,
          },
        },
        scene: new GameScene(chickenAsset),
        backgroundColor: '#0a0a0c',
      };
      gameInstance.current = new Phaser.Game(config);
    }

    return () => {
      gameInstance.current?.destroy(true);
      gameInstance.current = null;
    };
  }, []);

  return <div ref={gameContainer} className="flex justify-center items-center" />;
};

export default ChickenRunGame;
