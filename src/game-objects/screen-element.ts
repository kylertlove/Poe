/** Base for anything placed in the world. `x`, `y` is the center (Java `ScreenElement`). */
export class ScreenElement {
  constructor(
    public x: number,
    public y: number,
    public width: number,
    public height: number,
  ) {}
}
