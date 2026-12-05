//# sourceMappingURL=render.mjs.map
import * as $float from "../gleam_stdlib/gleam/float.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import {
  setDrawing as set_drawing,
  setSpeed as set_speed,
  resetClock as reset_clock,
} from "./canvas.mjs";
import {
  Ok,
  Empty as $Empty,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
  makeError,
  divideFloat,
} from "./gleam.mjs";
import * as $play from "./play.mjs";
import * as $shape from "./shape.mjs";
import { Court, Defense, Line } from "./shape.mjs";

export { reset_clock, set_drawing, set_speed };

const FILEPATH = "src/render.gleam";

export class RenderPath extends $CustomType {
  constructor(points, thickness, color, start, end) {
    super();
    this.points = points;
    this.thickness = thickness;
    this.color = color;
    this.start = start;
    this.end = end;
  }
}
export const RenderPath$RenderPath = (points, thickness, color, start, end) =>
  new RenderPath(points, thickness, color, start, end);
export const RenderPath$isRenderPath = (value) => value instanceof RenderPath;
export const RenderPath$RenderPath$points = (value) => value.points;
export const RenderPath$RenderPath$0 = (value) => value.points;
export const RenderPath$RenderPath$thickness = (value) => value.thickness;
export const RenderPath$RenderPath$1 = (value) => value.thickness;
export const RenderPath$RenderPath$color = (value) => value.color;
export const RenderPath$RenderPath$2 = (value) => value.color;
export const RenderPath$RenderPath$start = (value) => value.start;
export const RenderPath$RenderPath$3 = (value) => value.start;
export const RenderPath$RenderPath$end = (value) => value.end;
export const RenderPath$RenderPath$4 = (value) => value.end;

export class Colors extends $CustomType {
  constructor(offense, defense, court) {
    super();
    this.offense = offense;
    this.defense = defense;
    this.court = court;
  }
}
export const Colors$Colors = (offense, defense, court) =>
  new Colors(offense, defense, court);
export const Colors$isColors = (value) => value instanceof Colors;
export const Colors$Colors$offense = (value) => value.offense;
export const Colors$Colors$0 = (value) => value.offense;
export const Colors$Colors$defense = (value) => value.defense;
export const Colors$Colors$1 = (value) => value.defense;
export const Colors$Colors$court = (value) => value.court;
export const Colors$Colors$2 = (value) => value.court;

export function render_path(path, color) {
  let $ = path.shape;
  if ($ instanceof Line) {
    let a = $.start;
    let b = $.end;
    return new RenderPath(
      listPrepend(a, listPrepend(b, $List$Empty$const)),
      path.thickness,
      color,
      path.start,
      path.end,
    );
  } else {
    let shape = $;
    return new RenderPath(
      $list.flat_map($play.pieces(shape), (piece) => { return piece.points; }),
      path.thickness,
      color,
      path.start,
      path.end,
    );
  }
}

function distance(a, b) {
  let dx = b.x - a.x;
  let dy = b.y - a.y;
  let $ = $float.square_root((dx * dx) + (dy * dy));
  let d;
  if ($ instanceof Ok) {
    d = $[0];
  } else {
    throw makeError(
      "let_assert",
      FILEPATH,
      "render",
      127,
      "distance",
      "Pattern match failed, no pattern matched the value.",
      {
        value: $,
        start: 4411,
        end: 4469,
        pattern_start: 4422,
        pattern_end: 4427
      }
    )
  }
  return d;
}

function length(points) {
  if (points instanceof $Empty) {
    return 0.0;
  } else {
    let $ = points.tail;
    if ($ instanceof $Empty) {
      return 0.0;
    } else {
      let a = points.head;
      let b = $.head;
      let rest = $.tail;
      return distance(a, b) + length(listPrepend(b, rest));
    }
  }
}

function color_of(shape, colors) {
  if (shape instanceof Court) {
    return colors.court;
  } else if (shape instanceof Defense) {
    if (shape.shape instanceof Court) {
      return colors.court;
    } else {
      return colors.defense;
    }
  } else {
    return colors.offense;
  }
}

/**
 * Every stroke of path as its own RenderPath, in the colour for its shape. The
 * path's window from start to end is shared out among the strokes in order, in
 * proportion to their lengths (and the gaps between them), so they are drawn
 * one after another at a steady pen speed. A path with end <= start still
 * appears complete at once.
 */
export function render_paths(path, colors) {
  let color = color_of(path.shape, colors);
  let pieces = $play.pieces(path.shape);
  let total = $list.fold(
    pieces,
    0.0,
    (sum, piece) => { return (sum + piece.gap) + length(piece.points); },
  );
  let duration = path.end - path.start;
  let $ = (duration <= 0.0) || (total <= 0.0);
  if ($) {
    return $list.map(
      pieces,
      (piece) => {
        return new RenderPath(
          piece.points,
          path.thickness,
          color,
          path.start,
          path.end,
        );
      },
    );
  } else {
    let time_at = (distance) => {
      return path.start + (divideFloat((duration * distance), total));
    };
    let $1 = $list.map_fold(
      pieces,
      0.0,
      (travelled, piece) => {
        let from = travelled + piece.gap;
        let to = from + length(piece.points);
        return [
          to,
          new RenderPath(
            piece.points,
            path.thickness,
            color,
            time_at(from),
            time_at(to),
          ),
        ];
      },
    );
    let rendered = $1[1];
    return rendered;
  }
}
