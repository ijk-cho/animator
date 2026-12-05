//# sourceMappingURL=shape.mjs.map
import { CustomType as $CustomType } from "./gleam.mjs";

export class Point extends $CustomType {
  constructor(x, y) {
    super();
    this.x = x;
    this.y = y;
  }
}
export const Point$Point = (x, y) => new Point(x, y);
export const Point$isPoint = (value) => value instanceof Point;
export const Point$Point$x = (value) => value.x;
export const Point$Point$0 = (value) => value.x;
export const Point$Point$y = (value) => value.y;
export const Point$Point$1 = (value) => value.y;

export class Line extends $CustomType {
  constructor(start, end) {
    super();
    this.start = start;
    this.end = end;
  }
}
export const Shape$Line = (start, end) => new Line(start, end);
export const Shape$isLine = (value) => value instanceof Line;
export const Shape$Line$start = (value) => value.start;
export const Shape$Line$0 = (value) => value.start;
export const Shape$Line$end = (value) => value.end;
export const Shape$Line$1 = (value) => value.end;

export class Court extends $CustomType {}
export const Shape$Court$const = new Court();
export const Shape$Court = () => Shape$Court$const;
export const Shape$isCourt = (value) => value instanceof Court;

export class Player extends $CustomType {
  constructor(position, number) {
    super();
    this.position = position;
    this.number = number;
  }
}
export const Shape$Player = (position, number) => new Player(position, number);
export const Shape$isPlayer = (value) => value instanceof Player;
export const Shape$Player$position = (value) => value.position;
export const Shape$Player$0 = (value) => value.position;
export const Shape$Player$number = (value) => value.number;
export const Shape$Player$1 = (value) => value.number;

export class Defense extends $CustomType {
  constructor(shape) {
    super();
    this.shape = shape;
  }
}
export const Shape$Defense = (shape) => new Defense(shape);
export const Shape$isDefense = (value) => value instanceof Defense;
export const Shape$Defense$shape = (value) => value.shape;
export const Shape$Defense$0 = (value) => value.shape;

export class Dribble extends $CustomType {
  constructor(start, end) {
    super();
    this.start = start;
    this.end = end;
  }
}
export const Shape$Dribble = (start, end) => new Dribble(start, end);
export const Shape$isDribble = (value) => value instanceof Dribble;
export const Shape$Dribble$start = (value) => value.start;
export const Shape$Dribble$0 = (value) => value.start;
export const Shape$Dribble$end = (value) => value.end;
export const Shape$Dribble$1 = (value) => value.end;

export class Pass extends $CustomType {
  constructor(start, end) {
    super();
    this.start = start;
    this.end = end;
  }
}
export const Shape$Pass = (start, end) => new Pass(start, end);
export const Shape$isPass = (value) => value instanceof Pass;
export const Shape$Pass$start = (value) => value.start;
export const Shape$Pass$0 = (value) => value.start;
export const Shape$Pass$end = (value) => value.end;
export const Shape$Pass$1 = (value) => value.end;

export class Screen extends $CustomType {
  constructor(start, end) {
    super();
    this.start = start;
    this.end = end;
  }
}
export const Shape$Screen = (start, end) => new Screen(start, end);
export const Shape$isScreen = (value) => value instanceof Screen;
export const Shape$Screen$start = (value) => value.start;
export const Shape$Screen$0 = (value) => value.start;
export const Shape$Screen$end = (value) => value.end;
export const Shape$Screen$1 = (value) => value.end;

export class Shot extends $CustomType {
  constructor(start, hoop) {
    super();
    this.start = start;
    this.hoop = hoop;
  }
}
export const Shape$Shot = (start, hoop) => new Shot(start, hoop);
export const Shape$isShot = (value) => value instanceof Shot;
export const Shape$Shot$start = (value) => value.start;
export const Shape$Shot$0 = (value) => value.start;
export const Shape$Shot$hoop = (value) => value.hoop;
export const Shape$Shot$1 = (value) => value.hoop;

export class Path extends $CustomType {
  constructor(shape, start, end, thickness) {
    super();
    this.shape = shape;
    this.start = start;
    this.end = end;
    this.thickness = thickness;
  }
}
export const Path$Path = (shape, start, end, thickness) =>
  new Path(shape, start, end, thickness);
export const Path$isPath = (value) => value instanceof Path;
export const Path$Path$shape = (value) => value.shape;
export const Path$Path$0 = (value) => value.shape;
export const Path$Path$start = (value) => value.start;
export const Path$Path$1 = (value) => value.start;
export const Path$Path$end = (value) => value.end;
export const Path$Path$2 = (value) => value.end;
export const Path$Path$thickness = (value) => value.thickness;
export const Path$Path$3 = (value) => value.thickness;
