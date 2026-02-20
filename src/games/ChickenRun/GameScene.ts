// src/games/ChickenRun/GameScene.ts
import Phaser from 'phaser';

export const PlayerState = {
  IDLE: "IDLE",
  JUMPING: "JUMPING",
  DUCKING: "DUCKING",
  SLIDING: "SLIDING"
} as const;

export type PlayerState = typeof PlayerState[keyof typeof PlayerState];

export class GameScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite;
  private ground!: Phaser.Physics.Arcade.StaticGroup;
  private obstacles!: Phaser.Physics.Arcade.Group;
  
  private score: number = 0;
  private highScore: number = 0;
  private scoreText!: Phaser.GameObjects.Text;
  private highScoreText!: Phaser.GameObjects.Text;
  private startText!: Phaser.GameObjects.Text;
  private stateText!: Phaser.GameObjects.Text;
  
  private isGameOver: boolean = false;
  private isGameStarted: boolean = false;
  private playerState: PlayerState = PlayerState.IDLE;
  
  private chickenAssetUrl: string;
  private spawnTimer?: Phaser.Time.TimerEvent;
  private readonly STORAGE_KEY = 'chicken-run-high-score';

  // Double tap logic for 'D'
  private lastDKeyPressTime: number = 0;
  private readonly DOUBLE_TAP_DELAY = 300; // ms

  constructor(chickenAssetUrl: string) {
    super('GameScene');
    this.chickenAssetUrl = chickenAssetUrl;
  }

  preload() {
    this.load.image('player', this.chickenAssetUrl);
    // Ground
    this.make.graphics({ fillStyle: { color: 0x8b4513 } }).fillRect(0, 0, 800, 20).generateTexture('ground', 800, 20);
    
    // REDESIGNED OBSTACLES: Taller to block multiple ways
    // Low: Tall enough that you MUST jump. Jumping clears it, but ducking/sliding hits it.
    this.make.graphics({ fillStyle: { color: 0xff0000 } }).fillRect(0, 0, 30, 80).generateTexture('obs_low', 30, 80); 
    
    // Mid: Positioned such that you MUST slide. Jumps/Ducks will hit it.
    // Lowering it to block ducks and making it tall to block jumps
    this.make.graphics({ fillStyle: { color: 0x00ff00 } }).fillRect(0, 0, 80, 50).generateTexture('obs_mid', 80, 50); 
    
    // High: Hangs low enough that you MUST duck. Sliding/Standing hits it.
    this.make.graphics({ fillStyle: { color: 0xffff00 } }).fillRect(0, 0, 100, 80).generateTexture('obs_high', 100, 80); 
  }

  create() {
    const savedHighScore = localStorage.getItem(this.STORAGE_KEY);
    this.highScore = savedHighScore ? parseInt(savedHighScore, 10) : 0;

    this.ground = this.physics.add.staticGroup();
    this.ground.create(400, 580, 'ground').refreshBody();

    this.player = this.physics.add.sprite(100, 450, 'player');
    this.player.setScale(0.15);
    this.player.setTintFill(0xffffff);
    this.player.setCollideWorldBounds(true);
    this.player.setGravityY(2000); 
    
    this.resetPlayerHitbox();
    
    this.physics.add.collider(this.player, this.ground);

    this.obstacles = this.physics.add.group();
    this.physics.add.collider(this.obstacles, this.ground);

    // UI
    this.scoreText = this.add.text(16, 16, 'Score: 0', { fontSize: '32px', color: '#fff' }).setAlpha(0);
    this.highScoreText = this.add.text(16, 54, `High Score: ${this.highScore}`, { fontSize: '20px', color: '#aaa' });
    this.stateText = this.add.text(400, 50, '', { fontSize: '24px', color: '#3b82f6' }).setOrigin(0.5);

    this.startText = this.add.text(400, 300, 'CHICKEN RUN\n\nSpace: Jump | S: Duck | Double D: Slide', { 
        fontSize: '32px', color: '#fff', align: 'center' 
    }).setOrigin(0.5);

    // Controls
    this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE).on('down', () => this.handleJump());
    this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.S).on('down', () => this.handleDuck());
    this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.S).on('up', () => this.stopDuck());
    this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.D).on('down', () => this.handleSlideAttempt());

    this.input.on('pointerdown', () => this.handleJump());
  }

  handleJump() {
    if (this.isGameOver) return;
    if (!this.isGameStarted) {
        this.startGame();
        return;
    }
    if (this.player.body?.blocked.down && this.playerState === PlayerState.IDLE) {
      this.player.setVelocityY(-900);
      this.playerState = PlayerState.JUMPING;
    }
  }

  handleDuck() {
    if (!this.isGameStarted || this.isGameOver || this.playerState !== PlayerState.IDLE) return;
    this.playerState = PlayerState.DUCKING;
    this.player.setScale(0.15, 0.08); // Squash
    this.player.body?.setSize(this.player.width * 0.8, this.player.height * 0.4);
    this.player.body?.setOffset(this.player.width * 0.1, this.player.height * 0.5);
    this.stateText.setText('DUCKING');
  }

  stopDuck() {
    if (this.playerState === PlayerState.DUCKING) {
        this.resetPlayerState();
    }
  }

  handleSlideAttempt() {
    const now = this.time.now;
    if (now - this.lastDKeyPressTime < this.DOUBLE_TAP_DELAY) {
        this.executeSlide();
    }
    this.lastDKeyPressTime = now;
  }

  executeSlide() {
    if (!this.isGameStarted || this.isGameOver || !this.player.body?.blocked.down) return;
    
    this.playerState = PlayerState.SLIDING;
    this.player.setScale(0.2, 0.05); // Stretch flat
    this.player.body?.setSize(this.player.width * 1.2, this.player.height * 0.2);
    this.player.body?.setOffset(-this.player.width * 0.1, this.player.height * 0.7);
    this.stateText.setText('SLIDING');
    
    // Slide duration
    this.time.delayedCall(600, () => {
        if (this.playerState === PlayerState.SLIDING) this.resetPlayerState();
    });
  }

  resetPlayerState() {
    this.playerState = PlayerState.IDLE;
    this.player.setScale(0.15);
    this.resetPlayerHitbox();
    this.stateText.setText('');
  }

  resetPlayerHitbox() {
    this.player.body?.setSize(this.player.width * 0.5, this.player.height * 0.7);
    this.player.body?.setOffset(this.player.width * 0.25, this.player.height * 0.15);
  }

  startGame() {
    this.isGameStarted = true;
    this.startText.destroy();
    this.scoreText.setAlpha(1);
    this.spawnTimer = this.time.addEvent({
      delay: 1800,
      callback: this.spawnObstacle,
      callbackScope: this,
      loop: true,
    });
  }

  update(time: number, delta: number) {
    if (this.isGameOver || !this.isGameStarted) return;

    if (this.playerState === PlayerState.JUMPING && this.player.body?.blocked.down) {
        this.playerState = PlayerState.IDLE;
    }

    this.score += delta * 0.01;
    const currentScore = Math.floor(this.score);
    this.scoreText.setText(`Score: ${currentScore}`);

    if (currentScore > this.highScore) {
        this.highScore = currentScore;
        this.highScoreText.setText(`High Score: ${this.highScore}`);
    }
    
    this.obstacles.getChildren().forEach(obstacle => {
        const obs = obstacle as Phaser.Physics.Arcade.Sprite;
        obs.setVelocityX(-450); 

        // COLLISION LOGIC
        if (this.physics.overlap(this.player, obs)) {
            this.gameOver();
        }

        // SCORING
        if (!this.isGameOver && !obs.getData('scored') && obs.x < this.player.x - 30) {
            obs.setData('scored', true);
            this.score += 5;
            this.scoreText.setScale(1.2);
            this.time.delayedCall(100, () => this.scoreText.setScale(1));
        }

        if (obs.x < -100) obs.destroy();
    });
  }

  spawnObstacle() {
    if (this.isGameOver || !this.isGameStarted) return;
    
    const rand = Math.random();
    let type = 'obs_low';
    let y = 530; // Low - you MUST jump. 

    if (rand > 0.66) {
        type = 'obs_high';
        y = 480; // High - you MUST duck. Standing or sliding hits it.
    } else if (rand > 0.33) {
        type = 'obs_mid';
        y = 510; // Mid - you MUST slide. Jumps or ducks hit it.
    }

    const obstacle = this.obstacles.create(850, y, type);
    obstacle.setImmovable(true);
    obstacle.body.allowGravity = false;
    obstacle.setData('scored', false);
  }

  gameOver() {
    this.isGameOver = true;
    this.isGameStarted = false;
    this.physics.pause();
    this.player.setTint(0xff0000);
    if (this.spawnTimer) this.spawnTimer.remove();
    localStorage.setItem(this.STORAGE_KEY, Math.floor(this.highScore).toString());
    this.add.text(400, 300, 'GAME OVER', { fontSize: '64px', color: '#fff' }).setOrigin(0.5);
    this.add.text(400, 350, 'Click to Restart', { fontSize: '32px', color: '#fff' }).setOrigin(0.5);
    this.input.once('pointerdown', () => {
        this.isGameOver = false;
        this.isGameStarted = false;
        this.score = 0;
        this.playerState = PlayerState.IDLE;
        this.scene.restart();
    });
  }
}
