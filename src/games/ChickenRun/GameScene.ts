// src/games/ChickenRun/GameScene.ts
import Phaser from 'phaser';

export class GameScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite;
  private ground!: Phaser.Physics.Arcade.StaticGroup;
  private obstacles!: Phaser.Physics.Arcade.Group;
  private score: number = 0;
  private highScore: number = 0;
  private scoreText!: Phaser.GameObjects.Text;
  private highScoreText!: Phaser.GameObjects.Text;
  private startText!: Phaser.GameObjects.Text;
  
  private isGameOver: boolean = false;
  private isGameStarted: boolean = false;
  private chickenAssetUrl: string;

  private spawnTimer?: Phaser.Time.TimerEvent;
  private readonly STORAGE_KEY = 'chicken-run-high-score';

  constructor(chickenAssetUrl: string) {
    super('GameScene');
    this.chickenAssetUrl = chickenAssetUrl;
  }

  preload() {
    this.load.image('player', this.chickenAssetUrl);
    this.make.graphics({ fillStyle: { color: 0x8b4513 } }).fillRect(0, 0, 800, 20).generateTexture('ground', 800, 20);
    this.make.graphics({ fillStyle: { color: 0xff0000 } }).fillRect(0, 0, 30, 60).generateTexture('obstacle', 30, 60);
  }

  create() {
    // Load high score
    const savedHighScore = localStorage.getItem(this.STORAGE_KEY);
    this.highScore = savedHighScore ? parseInt(savedHighScore, 10) : 0;

    this.ground = this.physics.add.staticGroup();
    this.ground.create(400, 580, 'ground').refreshBody();

    this.player = this.physics.add.sprite(100, 450, 'player');
    this.player.setScale(0.15);
    this.player.setTintFill(0xffffff);
    this.player.setBounce(0);
    this.player.setCollideWorldBounds(true);
    this.player.setGravityY(1500); 
    
    this.player.body?.setSize(this.player.width * 0.5, this.player.height * 0.7);
    this.player.body?.setOffset(this.player.width * 0.25, this.player.height * 0.15);
    
    this.physics.add.collider(this.player, this.ground);

    this.obstacles = this.physics.add.group();
    this.physics.add.collider(this.obstacles, this.ground);
    this.physics.add.collider(this.player, this.obstacles, this.gameOver, undefined, this);

    // UI
    this.scoreText = this.add.text(16, 16, 'Score: 0', { fontSize: '32px', color: '#fff' }).setAlpha(0);
    this.highScoreText = this.add.text(16, 54, `High Score: ${this.highScore}`, { fontSize: '20px', color: '#aaa' });

    // Start Screen Overlay
    this.startText = this.add.text(400, 300, 'CHICKEN RUN\n\nClick or Space to Play', { 
        fontSize: '48px', 
        color: '#fff', 
        align: 'center' 
    }).setOrigin(0.5);

    // Initial Input Handling
    this.input.on('pointerdown', () => this.handleInput());
    this.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE).on('down', () => this.handleInput());
  }

  handleInput() {
    if (this.isGameOver) return;
    
    if (!this.isGameStarted) {
        this.startGame();
    } else {
        this.executeJump();
    }
  }

  startGame() {
    this.isGameStarted = true;
    this.startText.destroy();
    this.scoreText.setAlpha(1);
    
    // Start Spawning
    this.spawnTimer = this.time.addEvent({
      delay: 2000,
      callback: this.spawnObstacle,
      callbackScope: this,
      loop: true,
    });
  }

  executeJump() {
    if (this.player.body?.blocked.down || this.player.body?.touching.down) {
      this.player.setVelocityY(-850);
    }
  }

  update(time: number, delta: number) {
    if (this.isGameOver || !this.isGameStarted) return;

    // Update score
    this.score += delta * 0.01;
    const currentScore = Math.floor(this.score);
    this.scoreText.setText(`Score: ${currentScore}`);

    if (currentScore > this.highScore) {
        this.highScore = currentScore;
        this.highScoreText.setText(`High Score: ${this.highScore}`);
        this.highScoreText.setTint(0x3b82f6);
    }
    
    // Move obstacles
    this.obstacles.getChildren().forEach(obstacle => {
        const obs = obstacle as Phaser.Physics.Arcade.Sprite;
        obs.setVelocityX(-400); 

        if (!this.isGameOver && !obs.getData('scored') && obs.x < this.player.x - 30) {
            obs.setData('scored', true);
            this.score += 5;
            this.scoreText.setScale(1.2);
            this.time.delayedCall(100, () => this.scoreText.setScale(1));
        }

        if (obs.x < -50) {
            obs.destroy();
        }
    });
  }

  spawnObstacle() {
    if (this.isGameOver || !this.isGameStarted) return;
    const obstacle = this.obstacles.create(850, 520, 'obstacle');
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
        this.score = 0;
        this.scene.restart();
    });
  }
}
