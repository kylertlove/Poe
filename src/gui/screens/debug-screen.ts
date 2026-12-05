import type { Renderer } from "../../engine/renderer";
import type { GameState } from "../../engine/game";

/** Values the debug screen shows. Gathered by the game each frame. */
export interface DebugInfo {
  readonly fps: number;
  readonly playerX: number;
  readonly playerY: number;
  readonly health: number;
  readonly enemyCount: number;
  readonly levelName: string;
  readonly windowWidthPx: number;
  readonly windowHeightPx: number;
  readonly unitsWide: number;
  readonly unitsTall: number;
  readonly meleeAttacking: boolean;
  readonly meleeName: string;
  readonly rangedName: string;
  readonly canRangedAttack: boolean;
  readonly state: GameState;
}

/**
 * Java `DebugScreen`: a text overlay toggled with P. `debugLines` is pure so the text can be
 * tested. Java's "Window Width" line printed the units-tall value under the wrong label. This
 * port labels each value correctly.
 */
export function debugLines(info: DebugInfo): string[] {
  return [
    `FPS: ${info.fps.toFixed(0)}`,
    `Player: X:${Math.round(info.playerX)}, Y:${Math.round(info.playerY)}`,
    `Player Health: ${info.health.toFixed(0)}`,
    `Enemies: ${info.enemyCount}`,
    `Level: ${info.levelName}`,
    `Window: ${info.windowWidthPx} x ${info.windowHeightPx} px, Units: ${info.unitsWide.toFixed(1)} x ${info.unitsTall.toFixed(1)}`,
    `Attacking: ${info.meleeAttacking} with ${info.meleeName}`,
    `Range Weapon: ${info.rangedName}`,
    `Can Range Attack: ${info.canRangedAttack}`,
    `State: ${info.state}`,
  ];
}

export class DebugScreen {
  constructor(private readonly renderer: Renderer) {}

  /** Draws the debug text in the top-left corner. */
  draw(info: DebugInfo): void {
    this.renderer.drawHudText(debugLines(info));
  }
}
