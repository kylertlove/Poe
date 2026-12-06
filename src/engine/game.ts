import { LightSource } from "../detection/light-source";
import { Captain } from "../game-objects/entities/intelligent/captain";
import { GuiManager } from "../gui/gui-manager";
import type { DebugInfo } from "../gui/screens/debug-screen";
import { Level1 } from "../world/levels/level1";
import { type CombatInput, World } from "../world/world";
import { type GameSprites, PLAYER_ROW, PLAYER_SHEET, facingRow, loadSprites } from "./assets";
import { Camera, type Point } from "./camera";
import { type InputAction, Input } from "./input";
import { FixedStepLoop } from "./loop";
import { Renderer } from "./renderer";
import { GameClock } from "./timers";

/** Level seed used when the URL has no `?seed=` value. */
export const DEFAULT_SEED = 1;

/** Light radii in world units. Tune in the browser against the Java look. */
const LIGHT_INNER_RADIUS = 4;
const LIGHT_OUTER_RADIUS = 9;

export enum GameState {
  Playing = "playing",
  Paused = "paused",
  GameOver = "gameOver",
}

/** Owns the loop, input, camera, renderer, world, and game clock. */
export class Game {
  state: GameState = GameState.Playing;
  debug = true;

  private readonly camera = new Camera();
  private readonly renderer: Renderer;
  private readonly input = new Input();
  private readonly loop: FixedStepLoop;
  private readonly clock = new GameClock();
  private readonly world: World;
  private readonly levelName: string;
  private readonly gui: GuiManager;
  private readonly light = new LightSource(LIGHT_INNER_RADIUS, LIGHT_OUTER_RADIUS);
  /** Set by `start()` once the images have loaded. Render and update need it. */
  private sprites: GameSprites | null = null;

  constructor(canvas: HTMLCanvasElement, seed = DEFAULT_SEED) {
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas 2D context not available");
    }
    this.renderer = new Renderer(canvas, ctx, this.camera);
    this.loop = new FixedStepLoop({
      update: (dt) => this.update(dt),
      render: () => this.render(),
    });
    const level = new Level1();
    this.levelName = level.name;
    this.world = World.fromLevel(level, seed);
    this.gui = new GuiManager(this.renderer, this.camera, () => this.togglePause());
  }

  async start(): Promise<void> {
    this.sprites = await loadSprites();
    this.renderer.resize();
    window.addEventListener("resize", () => this.renderer.resize());
    this.input.attach(window);
    this.loop.start();
  }

  update(dt: number): void {
    for (const action of this.input.drainActions()) {
      this.handleAction(action);
    }
    // Clicks reach the pause menu only while paused. Java routed them the same way.
    for (const click of this.input.drainClicks()) {
      if (this.state === GameState.Paused) {
        this.gui.pause.clickHandler(this.camera.screenToWorld(click.x, click.y));
      }
    }
    if (this.state !== GameState.Playing) return;

    // The clock advances only while playing, so cooldowns pause with the game.
    this.clock.advance(dt);
    this.world.update(dt, this.readMoveIntent(), this.clock, this.readCombatInput());
    if (this.world.player.isMoving) {
      this.sprites?.playerWalk.update(dt);
    } else {
      this.sprites?.playerWalk.reset();
    }
    if (!this.world.player.isActive) {
      this.state = GameState.GameOver;
    }
    this.camera.follow(this.world.player.x, this.world.player.y);
    this.light.follow(this.world.player.x, this.world.player.y);
  }

  private readMoveIntent(): Point {
    return {
      x: (this.input.isDown("KeyD") ? 1 : 0) - (this.input.isDown("KeyA") ? 1 : 0),
      y: (this.input.isDown("KeyW") ? 1 : 0) - (this.input.isDown("KeyS") ? 1 : 0),
    };
  }

  /** Cursor in world space (Java aimed at the mouse), plus the two fire buttons. */
  private readCombatInput(): CombatInput {
    return {
      aim: this.camera.screenToWorld(this.input.mouse.x, this.input.mouse.y),
      melee: this.input.leftDown,
      ranged: this.input.rightDown,
    };
  }

  private handleAction(action: InputAction): void {
    const weapons = this.world.weapons;
    switch (action) {
      case "toggleDebug":
        this.debug = !this.debug;
        break;
      case "togglePause":
        this.togglePause();
        break;
      case "weapon1":
        weapons.selectRanged(0);
        break;
      case "weapon2":
        weapons.selectRanged(1);
        break;
      case "cycleWeapon":
        weapons.cycleRanged();
        break;
    }
  }

  private togglePause(): void {
    if (this.state === GameState.Playing) {
      this.state = GameState.Paused;
    } else if (this.state === GameState.Paused) {
      this.state = GameState.Playing;
    }
  }

  private render(): void {
    const sprites = this.sprites;
    if (!sprites) return;
    const r = this.renderer;
    r.beginFrame();
    r.drawGrid();
    r.fillWorldRect(-0.1, -0.1, 0.2, 0.2, "#ffffff"); // origin marker
    for (const wall of this.world.walls) {
      r.fillWorldRect(
        wall.x - wall.width / 2,
        wall.y - wall.height / 2,
        wall.width,
        wall.height,
        "#000000",
      );
    }
    for (const enemy of this.world.enemies.values()) {
      if (enemy instanceof Captain) {
        const { frameWidth, frameHeight } = PLAYER_SHEET;
        r.drawSprite(sprites.playerSheet, enemy.x, enemy.y, enemy.width, enemy.height, enemy.rotation, {
          sx: 0,
          sy: PLAYER_ROW.down * frameHeight,
          sw: frameWidth,
          sh: frameHeight,
        });
      } else {
        r.drawSprite(sprites.grunt, enemy.x, enemy.y, enemy.width, enemy.height, enemy.rotation);
      }
    }
    const weapons = this.world.weapons;
    for (const shot of weapons.activeProjectiles()) {
      r.fillWorldRect(
        shot.x - shot.width / 2,
        shot.y - shot.height / 2,
        shot.width,
        shot.height,
        "#f1c40f",
      );
    }
    if (weapons.isSwinging) {
      const blade = weapons.melee;
      r.fillWorldRect(
        blade.x - blade.width / 2,
        blade.y - blade.height / 2,
        blade.width,
        blade.height,
        "#ecf0f1",
      );
    }
    const p = this.world.player;
    const { frameWidth, frameHeight } = PLAYER_SHEET;
    const column = sprites.playerWalk.current();
    r.drawSprite(sprites.playerSheet, p.x, p.y, (p.height * frameWidth) / frameHeight, p.height, 0, {
      sx: column * frameWidth,
      sy: facingRow(p.rotation) * frameHeight,
      sw: frameWidth,
      sh: frameHeight,
    });
    r.drawLight(this.light);

    if (this.debug) {
      this.gui.debug.draw(this.debugInfo());
    }
    if (this.state === GameState.Paused) {
      this.gui.pause.openGui();
    }
    if (this.state === GameState.GameOver) {
      this.gui.gameOver.openGui();
    }
  }

  private debugInfo(): DebugInfo {
    const p = this.world.player;
    const weapons = this.world.weapons;
    return {
      fps: this.loop.fps,
      playerX: p.x,
      playerY: p.y,
      health: p.health,
      enemyCount: this.world.enemies.size,
      levelName: this.levelName,
      windowWidthPx: this.renderer.widthPx,
      windowHeightPx: this.renderer.heightPx,
      unitsWide: this.camera.unitsWide,
      unitsTall: this.camera.unitsTall,
      meleeAttacking: weapons.isSwinging,
      meleeName: weapons.melee.name,
      rangedName: weapons.activeRangedName,
      canRangedAttack: weapons.canRangedAttack,
      state: this.state,
    };
  }
}
