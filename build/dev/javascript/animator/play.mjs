//# sourceMappingURL=play.mjs.map
import * as $float from "../gleam_stdlib/gleam/float.mjs";
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $string from "../gleam_stdlib/gleam/string.mjs";
import {
  Ok,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
  makeError,
  divideFloat,
} from "./gleam.mjs";
import { sin, cos, atan2 } from "./play_ffi.mjs";
import * as $shape from "./shape.mjs";
import { Court, Defense, Dribble, Line, Pass, Player, Point, Screen, Shot } from "./shape.mjs";

const FILEPATH = "src/play.gleam";

export class Piece extends $CustomType {
  constructor(points, gap) {
    super();
    this.points = points;
    this.gap = gap;
  }
}
export const Piece$Piece = (points, gap) => new Piece(points, gap);
export const Piece$isPiece = (value) => value instanceof Piece;
export const Piece$Piece$points = (value) => value.points;
export const Piece$Piece$0 = (value) => value.points;
export const Piece$Piece$gap = (value) => value.gap;
export const Piece$Piece$1 = (value) => value.gap;

const shot_bow = 0.15;

const screen_bar = 22.0;

const dash_gap = 14.0;

const dash_length = 20.0;

const arrow_side = 9.0;

const arrow_back = 16.0;

const zig_amplitude = 10.0;

const zig_length = 16.0;

const char_height = 26.0;

const char_width = 14.0;

const char_spacing = 5.0;

const label_max_width = 44.0;

const player_radius = 32.0;

const pi = 3.141592653589793;

/**
 * Where Court puts the centre of the hoop.
 */
export const hoop = /* @__PURE__ */ new Point(0.0, -330.0);

const half_court = 423.0;

const baseline = -423.0;

const half_width = 450.0;

function count_down(loop$i, loop$acc) {
  while (true) {
    let i = loop$i;
    let acc = loop$acc;
    let $ = i < 0;
    if ($) {
      return acc;
    } else {
      loop$i = i - 1;
      loop$acc = listPrepend(i, acc);
    }
  }
}

/**
 * [0, 1, ..., n].
 * 
 * @ignore
 */
function count_to(n) {
  return count_down(n, $List$Empty$const);
}

/**
 * p moved by distance along the unit vector direction.
 * 
 * @ignore
 */
function move(p, direction, distance) {
  return new Point(
    p.x + (direction.x * distance),
    p.y + (direction.y * distance),
  );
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
      "play",
      381,
      "distance",
      "Pattern match failed, no pattern matched the value.",
      {
        value: $,
        start: 11897,
        end: 11955,
        pattern_start: 11908,
        pattern_end: 11913
      }
    )
  }
  return d;
}

/**
 * The unit vector from a toward b (a must not equal b).
 * 
 * @ignore
 */
function unit(a, b) {
  let d = distance(a, b);
  return new Point(divideFloat((b.x - a.x), d), divideFloat((b.y - a.y), d));
}

/**
 * v turned a quarter turn.
 * 
 * @ignore
 */
function perpendicular(v) {
  return new Point(0.0 - v.y, v.x);
}

/**
 * A parabolic arc from a to the hoop h: a quadratic Bezier curve, whose control
 * point sits off the middle of the line on the side facing the baseline (the
 * top of the canvas), or to the left for a shot from straight in front.
 * 
 * @ignore
 */
function shot(a, h) {
  let len = distance(a, h);
  let $ = len < 1.0;
  if ($) {
    return listPrepend(a, listPrepend(h, $List$Empty$const));
  } else {
    let side = perpendicular(unit(a, h));
    let _block;
    let $1 = (side.y > 0.001) || ((side.y > -0.001) && (side.x > 0.0));
    if ($1) {
      _block = new Point(0.0 - side.x, 0.0 - side.y);
    } else {
      _block = side;
    }
    let side$1 = _block;
    let middle = new Point((a.x + h.x) / 2.0, (a.y + h.y) / 2.0);
    let control = move(middle, side$1, (2.0 * shot_bow) * len);
    let segments = 32;
    let _pipe = count_to(segments);
    return $list.map(
      _pipe,
      (i) => {
        let t = divideFloat($int.to_float(i), $int.to_float(segments));
        let u = 1.0 - t;
        return new Point(
          (((u * u) * a.x) + (((2.0 * u) * t) * control.x)) + ((t * t) * h.x),
          (((u * u) * a.y) + (((2.0 * u) * t) * control.y)) + ((t * t) * h.y),
        );
      },
    );
  }
}

function stroke(points) {
  return new Piece(points, 0.0);
}

/**
 * The screener's path from a to b, then the bar across it at b.
 * 
 * @ignore
 */
function screen(a, b) {
  let $ = distance(a, b) < 1.0;
  if ($) {
    return listPrepend(
      stroke(listPrepend(a, listPrepend(b, $List$Empty$const))),
      $List$Empty$const,
    );
  } else {
    let side = perpendicular(unit(a, b));
    return listPrepend(
      stroke(listPrepend(a, listPrepend(b, $List$Empty$const))),
      listPrepend(
        stroke(
          listPrepend(
            move(b, side, screen_bar),
            listPrepend(move(b, side, 0.0 - screen_bar), $List$Empty$const),
          ),
        ),
        $List$Empty$const,
      ),
    );
  }
}

function dashes(a, along, len, from) {
  let $ = from >= len;
  if ($) {
    return $List$Empty$const;
  } else {
    let to = $float.min(from + dash_length, len);
    let _block;
    let $1 = from === 0.0;
    if ($1) {
      _block = 0.0;
    } else {
      _block = dash_gap;
    }
    let gap = _block;
    return listPrepend(
      new Piece(
        listPrepend(
          move(a, along, from),
          listPrepend(move(a, along, to), $List$Empty$const),
        ),
        gap,
      ),
      dashes(a, along, len, to + dash_gap),
    );
  }
}

/**
 * Dashes from a to b, then an arrowhead at b.
 * 
 * @ignore
 */
function pass(a, b) {
  let len = distance(a, b);
  let $ = len < 1.0;
  if ($) {
    return listPrepend(
      stroke(listPrepend(a, listPrepend(b, $List$Empty$const))),
      $List$Empty$const,
    );
  } else {
    let along = unit(a, b);
    let side = perpendicular(along);
    let back = move(b, along, 0.0 - arrow_back);
    let arrowhead = stroke(
      listPrepend(
        move(back, side, arrow_side),
        listPrepend(
          b,
          listPrepend(move(back, side, 0.0 - arrow_side), $List$Empty$const),
        ),
      ),
    );
    return $list.append(
      dashes(a, along, len, 0.0),
      listPrepend(arrowhead, $List$Empty$const),
    );
  }
}

/**
 * A zigzag from a to b whose zigs are the same size however long it is.
 * 
 * @ignore
 */
function zigzag(a, b) {
  let len = distance(a, b);
  let $ = len < 1.0;
  if ($) {
    return listPrepend(a, listPrepend(b, $List$Empty$const));
  } else {
    let along = unit(a, b);
    let side = perpendicular(along);
    let n = $int.max(2, $float.round(divideFloat(len, zig_length)));
    let _block;
    let _pipe = count_to(n - 2);
    _block = $list.map(
      _pipe,
      (j) => {
        let i = j + 1;
        let _block$1;
        let $1 = (i % 2) === 0;
        if ($1) {
          _block$1 = 0.0 - zig_amplitude;
        } else {
          _block$1 = zig_amplitude;
        }
        let swing = _block$1;
        let p = move(
          a,
          along,
          divideFloat((len * $int.to_float(i)), $int.to_float(n)),
        );
        return move(p, side, swing);
      },
    );
    let middle = _block;
    return $list.flatten(
      listPrepend(
        listPrepend(a, $List$Empty$const),
        listPrepend(
          middle,
          listPrepend(listPrepend(b, $List$Empty$const), $List$Empty$const),
        ),
      ),
    );
  }
}

/**
 * A character's strokes, in a box from (0, 0) at its top left to (1, 1) at its
 * bottom right.
 * 
 * @ignore
 */
function glyph(char) {
  if (char === "0") {
    return listPrepend(
      listPrepend(
        [0.0, 0.0],
        listPrepend(
          [1.0, 0.0],
          listPrepend(
            [1.0, 1.0],
            listPrepend([0.0, 1.0], listPrepend([0.0, 0.0], $List$Empty$const)),
          ),
        ),
      ),
      $List$Empty$const,
    );
  } else if (char === "1") {
    return listPrepend(
      listPrepend(
        [0.2, 0.25],
        listPrepend([0.6, 0.0], listPrepend([0.6, 1.0], $List$Empty$const)),
      ),
      $List$Empty$const,
    );
  } else if (char === "2") {
    return listPrepend(
      listPrepend(
        [0.0, 0.0],
        listPrepend(
          [1.0, 0.0],
          listPrepend(
            [1.0, 0.5],
            listPrepend(
              [0.0, 0.5],
              listPrepend(
                [0.0, 1.0],
                listPrepend([1.0, 1.0], $List$Empty$const),
              ),
            ),
          ),
        ),
      ),
      $List$Empty$const,
    );
  } else if (char === "3") {
    return listPrepend(
      listPrepend(
        [0.0, 0.0],
        listPrepend(
          [1.0, 0.0],
          listPrepend([1.0, 1.0], listPrepend([0.0, 1.0], $List$Empty$const)),
        ),
      ),
      listPrepend(
        listPrepend([0.2, 0.5], listPrepend([1.0, 0.5], $List$Empty$const)),
        $List$Empty$const,
      ),
    );
  } else if (char === "4") {
    return listPrepend(
      listPrepend(
        [0.0, 0.0],
        listPrepend([0.0, 0.55], listPrepend([1.0, 0.55], $List$Empty$const)),
      ),
      listPrepend(
        listPrepend([0.8, 0.0], listPrepend([0.8, 1.0], $List$Empty$const)),
        $List$Empty$const,
      ),
    );
  } else if (char === "5") {
    return listPrepend(
      listPrepend(
        [1.0, 0.0],
        listPrepend(
          [0.0, 0.0],
          listPrepend(
            [0.0, 0.5],
            listPrepend(
              [1.0, 0.5],
              listPrepend(
                [1.0, 1.0],
                listPrepend([0.0, 1.0], $List$Empty$const),
              ),
            ),
          ),
        ),
      ),
      $List$Empty$const,
    );
  } else if (char === "6") {
    return listPrepend(
      listPrepend(
        [1.0, 0.0],
        listPrepend(
          [0.0, 0.0],
          listPrepend(
            [0.0, 1.0],
            listPrepend(
              [1.0, 1.0],
              listPrepend(
                [1.0, 0.5],
                listPrepend([0.0, 0.5], $List$Empty$const),
              ),
            ),
          ),
        ),
      ),
      $List$Empty$const,
    );
  } else if (char === "7") {
    return listPrepend(
      listPrepend(
        [0.0, 0.0],
        listPrepend([1.0, 0.0], listPrepend([0.4, 1.0], $List$Empty$const)),
      ),
      $List$Empty$const,
    );
  } else if (char === "8") {
    return listPrepend(
      listPrepend(
        [0.0, 0.0],
        listPrepend(
          [1.0, 0.0],
          listPrepend(
            [1.0, 1.0],
            listPrepend([0.0, 1.0], listPrepend([0.0, 0.0], $List$Empty$const)),
          ),
        ),
      ),
      listPrepend(
        listPrepend([0.0, 0.5], listPrepend([1.0, 0.5], $List$Empty$const)),
        $List$Empty$const,
      ),
    );
  } else if (char === "9") {
    return listPrepend(
      listPrepend(
        [1.0, 0.5],
        listPrepend(
          [0.0, 0.5],
          listPrepend(
            [0.0, 0.0],
            listPrepend(
              [1.0, 0.0],
              listPrepend(
                [1.0, 1.0],
                listPrepend([0.0, 1.0], $List$Empty$const),
              ),
            ),
          ),
        ),
      ),
      $List$Empty$const,
    );
  } else if (char === "X") {
    return listPrepend(
      listPrepend([0.0, 0.0], listPrepend([1.0, 1.0], $List$Empty$const)),
      listPrepend(
        listPrepend([1.0, 0.0], listPrepend([0.0, 1.0], $List$Empty$const)),
        $List$Empty$const,
      ),
    );
  } else if (char === "-") {
    return listPrepend(
      listPrepend([0.1, 0.5], listPrepend([0.9, 0.5], $List$Empty$const)),
      $List$Empty$const,
    );
  } else {
    return $List$Empty$const;
  }
}

/**
 * The strokes that write text centred on centre, in a simple line font.
 * 
 * @ignore
 */
function label_strokes(text, centre) {
  let chars = $string.to_graphemes(text);
  let n = $int.to_float($list.length(chars));
  let natural = (n * char_width) + ((n - 1.0) * char_spacing);
  let scale = $float.min(1.0, divideFloat(label_max_width, natural));
  let left = centre.x - (((natural * scale)) / 2.0);
  let top = centre.y - (((char_height * scale)) / 2.0);
  let _pipe = chars;
  let _pipe$1 = $list.index_map(
    _pipe,
    (char, i) => {
      let x0 = left + (($int.to_float(i) * (char_width + char_spacing)) * scale);
      let _pipe$1 = glyph(char);
      return $list.map(
        _pipe$1,
        (line) => {
          return stroke(
            $list.map(
              line,
              (uv) => {
                return new Point(
                  x0 + ((uv[0] * char_width) * scale),
                  top + ((uv[1] * char_height) * scale),
                );
              },
            ),
          );
        },
      );
    },
  );
  return $list.flatten(_pipe$1);
}

/**
 * The points of an arc from angle `from` to angle `to` (radians, measured as
 * on the canvas: 0 points right and positive angles turn toward +y, down).
 * 
 * @ignore
 */
function arc(centre, r, from, to, segments) {
  let _pipe = count_to(segments);
  return $list.map(
    _pipe,
    (i) => {
      let t = from + (divideFloat(
        ((to - from) * $int.to_float(i)),
        $int.to_float(segments)
      ));
      return new Point(centre.x + (r * cos(t)), centre.y + (r * sin(t)));
    },
  );
}

/**
 * A closed circle of the given number of segments, starting and ending at its
 * top.
 * 
 * @ignore
 */
function circle(centre, r, segments) {
  return arc(centre, r, -0.5 * pi, 1.5 * pi, segments);
}

/**
 * The circle, traced from its top, and then the label written in it.
 * 
 * @ignore
 */
function player(position, number, defense) {
  let _block;
  if (defense) {
    _block = "X" + $int.to_string(number);
  } else {
    _block = $int.to_string(number);
  }
  let label = _block;
  return listPrepend(
    stroke(circle(position, player_radius, 40)),
    label_strokes(label, position),
  );
}

function court() {
  let ft = 18.0;
  let corner_x = 22.0 * ft;
  let arc_r = 23.75 * ft;
  let $ = $float.square_root((arc_r * arc_r) - (corner_x * corner_x));
  let meet_dy;
  if ($ instanceof Ok) {
    meet_dy = $[0];
  } else {
    throw makeError(
      "let_assert",
      FILEPATH,
      "play",
      76,
      "court",
      "Pattern match failed, no pattern matched the value.",
      {
        value: $,
        start: 2402,
        end: 2488,
        pattern_start: 2413,
        pattern_end: 2424
      }
    )
  }
  let key_half = 8.0 * ft;
  let free_throw_y = baseline + (19.0 * ft);
  let backboard_y = baseline + (4.0 * ft);
  let rim_r = 0.75 * ft;
  return listPrepend(
    stroke(
      listPrepend(
        new Point(0.0 - half_width, baseline),
        listPrepend(
          new Point(half_width, baseline),
          listPrepend(
            new Point(half_width, half_court),
            listPrepend(
              new Point(0.0 - half_width, half_court),
              listPrepend(
                new Point(0.0 - half_width, baseline),
                $List$Empty$const,
              ),
            ),
          ),
        ),
      ),
    ),
    listPrepend(
      stroke(
        listPrepend(
          new Point(0.0 - key_half, baseline),
          listPrepend(
            new Point(0.0 - key_half, free_throw_y),
            listPrepend(
              new Point(key_half, free_throw_y),
              listPrepend(new Point(key_half, baseline), $List$Empty$const),
            ),
          ),
        ),
      ),
      listPrepend(
        stroke(circle(new Point(0.0, free_throw_y), 6.0 * ft, 48)),
        listPrepend(
          stroke(
            $list.flatten(
              listPrepend(
                listPrepend(
                  new Point(0.0 - corner_x, baseline),
                  $List$Empty$const,
                ),
                listPrepend(
                  arc(
                    hoop,
                    arc_r,
                    atan2(meet_dy, 0.0 - corner_x),
                    atan2(meet_dy, corner_x),
                    40,
                  ),
                  listPrepend(
                    listPrepend(
                      new Point(corner_x, baseline),
                      $List$Empty$const,
                    ),
                    $List$Empty$const,
                  ),
                ),
              ),
            ),
          ),
          listPrepend(
            stroke(arc(new Point(0.0, half_court), 6.0 * ft, pi, 2.0 * pi, 24)),
            listPrepend(
              stroke(
                listPrepend(
                  new Point(-3.0 * ft, backboard_y),
                  listPrepend(
                    new Point(3.0 * ft, backboard_y),
                    $List$Empty$const,
                  ),
                ),
              ),
              listPrepend(
                stroke(
                  listPrepend(
                    new Point(0.0, backboard_y),
                    listPrepend(
                      new Point(0.0, hoop.y - rim_r),
                      $List$Empty$const,
                    ),
                  ),
                ),
                listPrepend(stroke(circle(hoop, rim_r, 16)), $List$Empty$const),
              ),
            ),
          ),
        ),
      ),
    ),
  );
}

function pieces_of(loop$shape, loop$defense) {
  while (true) {
    let shape = loop$shape;
    let defense = loop$defense;
    if (shape instanceof Line) {
      let a = shape.start;
      let b = shape.end;
      return listPrepend(
        stroke(listPrepend(a, listPrepend(b, $List$Empty$const))),
        $List$Empty$const,
      );
    } else if (shape instanceof Court) {
      return court();
    } else if (shape instanceof Player) {
      let position = shape.position;
      let number = shape.number;
      return player(position, number, defense);
    } else if (shape instanceof Defense) {
      let inner = shape.shape;
      loop$shape = inner;
      loop$defense = true;
    } else if (shape instanceof Dribble) {
      let a = shape.start;
      let b = shape.end;
      return listPrepend(stroke(zigzag(a, b)), $List$Empty$const);
    } else if (shape instanceof Pass) {
      let a = shape.start;
      let b = shape.end;
      return pass(a, b);
    } else if (shape instanceof Screen) {
      let a = shape.start;
      let b = shape.end;
      return screen(a, b);
    } else {
      let a = shape.start;
      let h = shape.hoop;
      return listPrepend(stroke(shot(a, h)), $List$Empty$const);
    }
  }
}

/**
 * The strokes that draw shape, in drawing order.
 */
export function pieces(shape) {
  return pieces_of(shape, false);
}
