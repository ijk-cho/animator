//// The geometry of the basketball play shapes (the extension; see
//// extension.txt). Each shape becomes a list of Pieces: separate polylines that
//// the renderer draws one after another, as a pen would.
////
//// Court sizes use 18 units per foot, so the 50-foot-wide half court spans
//// x from -450 to 450 and the 47-foot depth spans y from -423 (the baseline,
//// at the top) to 423 (the half-court line).

import gleam/float
import gleam/int
import gleam/list
import gleam/string
import shape.{
  type Point, type Shape, Court, Defense, Dribble, Line, Pass, Player, Point,
  Screen, Shot,
}

/// One stroke of a shape. gap is how far the pen travels with nothing drawn
/// before this stroke starts (between the dashes of a pass, for example), so
/// the reveal keeps a steady speed across the gaps.
pub type Piece {
  Piece(points: List(Point), gap: Float)
}

/// Where Court puts the centre of the hoop.
pub const hoop = Point(0.0, -330.0)

const pi = 3.141592653589793

@external(javascript, "./play_ffi.mjs", "sin")
fn sin(x: Float) -> Float

@external(javascript, "./play_ffi.mjs", "cos")
fn cos(x: Float) -> Float

@external(javascript, "./play_ffi.mjs", "atan2")
fn atan2(y: Float, x: Float) -> Float

/// The strokes that draw shape, in drawing order.
pub fn pieces(shape: Shape) -> List(Piece) {
  pieces_of(shape, False)
}

// defense says whether the shape is a defender's, whose number gets an X.
fn pieces_of(shape: Shape, defense: Bool) -> List(Piece) {
  case shape {
    Line(a, b) -> [stroke([a, b])]
    Court -> court()
    Player(position, number) -> player(position, number, defense)
    Defense(inner) -> pieces_of(inner, True)
    Dribble(a, b) -> [stroke(zigzag(a, b))]
    Pass(a, b) -> pass(a, b)
    Screen(a, b) -> screen(a, b)
    Shot(a, h) -> [stroke(shot(a, h))]
  }
}

fn stroke(points: List(Point)) -> Piece {
  Piece(points, 0.0)
}

// ── Court ─────────────────────────────────────────────────────────────────

const half_width = 450.0

const baseline = -423.0

const half_court = 423.0

fn court() -> List(Piece) {
  let ft = 18.0
  // The three-point line: straight corner sections 22 ft from the centre of the
  // court, meeting an arc 23.75 ft from the hoop.
  let corner_x = 22.0 *. ft
  let arc_r = 23.75 *. ft
  let assert Ok(meet_dy) =
    float.square_root(arc_r *. arc_r -. corner_x *. corner_x)
  let key_half = 8.0 *. ft
  let free_throw_y = baseline +. 19.0 *. ft
  let backboard_y = baseline +. 4.0 *. ft
  let rim_r = 0.75 *. ft
  [
    // Sidelines, baseline, and half-court line.
    stroke([
      Point(0.0 -. half_width, baseline),
      Point(half_width, baseline),
      Point(half_width, half_court),
      Point(0.0 -. half_width, half_court),
      Point(0.0 -. half_width, baseline),
    ]),
    // The key.
    stroke([
      Point(0.0 -. key_half, baseline),
      Point(0.0 -. key_half, free_throw_y),
      Point(key_half, free_throw_y),
      Point(key_half, baseline),
    ]),
    // The free-throw circle.
    stroke(circle(Point(0.0, free_throw_y), 6.0 *. ft, 48)),
    // The three-point line: left corner, the arc round the hoop, right corner.
    stroke(
      list.flatten([
        [Point(0.0 -. corner_x, baseline)],
        arc(
          hoop,
          arc_r,
          atan2(meet_dy, 0.0 -. corner_x),
          atan2(meet_dy, corner_x),
          40,
        ),
        [Point(corner_x, baseline)],
      ]),
    ),
    // The centre circle's half at the half-court line.
    stroke(arc(Point(0.0, half_court), 6.0 *. ft, pi, 2.0 *. pi, 24)),
    // The backboard, the bracket to the rim, and the rim.
    stroke([Point(-3.0 *. ft, backboard_y), Point(3.0 *. ft, backboard_y)]),
    stroke([Point(0.0, backboard_y), Point(0.0, hoop.y -. rim_r)]),
    stroke(circle(hoop, rim_r, 16)),
  ]
}

// ── Player ────────────────────────────────────────────────────────────────

const player_radius = 32.0

// The size of one character of a label, before any shrinking to fit.
const char_width = 14.0

const char_height = 26.0

const char_spacing = 5.0

// The widest a label may be, so that it stays inside the circle.
const label_max_width = 44.0

/// The circle, traced from its top, and then the label written in it.
fn player(position: Point, number: Int, defense: Bool) -> List(Piece) {
  let label = case defense {
    True -> "X" <> int.to_string(number)
    False -> int.to_string(number)
  }
  [
    stroke(circle(position, player_radius, 40)),
    ..label_strokes(label, position)
  ]
}

/// The strokes that write text centred on centre, in a simple line font.
fn label_strokes(text: String, centre: Point) -> List(Piece) {
  let chars = string.to_graphemes(text)
  let n = int.to_float(list.length(chars))
  let natural = n *. char_width +. { n -. 1.0 } *. char_spacing
  let scale = float.min(1.0, label_max_width /. natural)
  let left = centre.x -. natural *. scale /. 2.0
  let top = centre.y -. char_height *. scale /. 2.0
  chars
  |> list.index_map(fn(char, i) {
    let x0 = left +. int.to_float(i) *. { char_width +. char_spacing } *. scale
    glyph(char)
    |> list.map(fn(line) {
      stroke(
        list.map(line, fn(uv) {
          Point(
            x0 +. uv.0 *. char_width *. scale,
            top +. uv.1 *. char_height *. scale,
          )
        }),
      )
    })
  })
  |> list.flatten
}

/// A character's strokes, in a box from (0, 0) at its top left to (1, 1) at its
/// bottom right.
fn glyph(char: String) -> List(List(#(Float, Float))) {
  case char {
    "0" -> [[#(0.0, 0.0), #(1.0, 0.0), #(1.0, 1.0), #(0.0, 1.0), #(0.0, 0.0)]]
    "1" -> [[#(0.2, 0.25), #(0.6, 0.0), #(0.6, 1.0)]]
    "2" -> [
      [
        #(0.0, 0.0),
        #(1.0, 0.0),
        #(1.0, 0.5),
        #(0.0, 0.5),
        #(0.0, 1.0),
        #(1.0, 1.0),
      ],
    ]
    "3" -> [
      [#(0.0, 0.0), #(1.0, 0.0), #(1.0, 1.0), #(0.0, 1.0)],
      [#(0.2, 0.5), #(1.0, 0.5)],
    ]
    "4" -> [
      [#(0.0, 0.0), #(0.0, 0.55), #(1.0, 0.55)],
      [#(0.8, 0.0), #(0.8, 1.0)],
    ]
    "5" -> [
      [
        #(1.0, 0.0),
        #(0.0, 0.0),
        #(0.0, 0.5),
        #(1.0, 0.5),
        #(1.0, 1.0),
        #(0.0, 1.0),
      ],
    ]
    "6" -> [
      [
        #(1.0, 0.0),
        #(0.0, 0.0),
        #(0.0, 1.0),
        #(1.0, 1.0),
        #(1.0, 0.5),
        #(0.0, 0.5),
      ],
    ]
    "7" -> [[#(0.0, 0.0), #(1.0, 0.0), #(0.4, 1.0)]]
    "8" -> [
      [#(0.0, 0.0), #(1.0, 0.0), #(1.0, 1.0), #(0.0, 1.0), #(0.0, 0.0)],
      [#(0.0, 0.5), #(1.0, 0.5)],
    ]
    "9" -> [
      [
        #(1.0, 0.5),
        #(0.0, 0.5),
        #(0.0, 0.0),
        #(1.0, 0.0),
        #(1.0, 1.0),
        #(0.0, 1.0),
      ],
    ]
    "X" -> [[#(0.0, 0.0), #(1.0, 1.0)], [#(1.0, 0.0), #(0.0, 1.0)]]
    "-" -> [[#(0.1, 0.5), #(0.9, 0.5)]]
    _ -> []
  }
}

// ── Dribble ───────────────────────────────────────────────────────────────

// The zigzag's size: how far along the line each zig goes, and how far it
// swings to either side.
const zig_length = 16.0

const zig_amplitude = 10.0

/// A zigzag from a to b whose zigs are the same size however long it is.
fn zigzag(a: Point, b: Point) -> List(Point) {
  let len = distance(a, b)
  case len <. 1.0 {
    True -> [a, b]
    False -> {
      let along = unit(a, b)
      let side = perpendicular(along)
      let n = int.max(2, float.round(len /. zig_length))
      let middle =
        count_to(n - 2)
        |> list.map(fn(j) {
          let i = j + 1
          let swing = case i % 2 == 0 {
            True -> 0.0 -. zig_amplitude
            False -> zig_amplitude
          }
          let p = move(a, along, len *. int.to_float(i) /. int.to_float(n))
          move(p, side, swing)
        })
      list.flatten([[a], middle, [b]])
    }
  }
}

// ── Pass ──────────────────────────────────────────────────────────────────

const dash_length = 20.0

const dash_gap = 14.0

// How far the arrowhead's barbs reach back from the tip, and out to each side.
const arrow_back = 16.0

const arrow_side = 9.0

/// Dashes from a to b, then an arrowhead at b.
fn pass(a: Point, b: Point) -> List(Piece) {
  let len = distance(a, b)
  case len <. 1.0 {
    True -> [stroke([a, b])]
    False -> {
      let along = unit(a, b)
      let side = perpendicular(along)
      let back = move(b, along, 0.0 -. arrow_back)
      let arrowhead =
        stroke([
          move(back, side, arrow_side),
          b,
          move(back, side, 0.0 -. arrow_side),
        ])
      list.append(dashes(a, along, len, 0.0), [arrowhead])
    }
  }
}

// The dashes from distance `from` along the line to its end at len.
fn dashes(a: Point, along: Point, len: Float, from: Float) -> List(Piece) {
  case from >=. len {
    True -> []
    False -> {
      let to = float.min(from +. dash_length, len)
      let gap = case from == 0.0 {
        True -> 0.0
        False -> dash_gap
      }
      [
        Piece([move(a, along, from), move(a, along, to)], gap),
        ..dashes(a, along, len, to +. dash_gap)
      ]
    }
  }
}

// ── Screen ────────────────────────────────────────────────────────────────

// How far the screen's bar reaches to each side of the line.
const screen_bar = 22.0

/// The screener's path from a to b, then the bar across it at b.
fn screen(a: Point, b: Point) -> List(Piece) {
  case distance(a, b) <. 1.0 {
    True -> [stroke([a, b])]
    False -> {
      let side = perpendicular(unit(a, b))
      [
        stroke([a, b]),
        stroke([move(b, side, screen_bar), move(b, side, 0.0 -. screen_bar)]),
      ]
    }
  }
}

// ── Shot ──────────────────────────────────────────────────────────────────

// How far the arc bows out from the straight line, as a fraction of the shot's
// length (so longer shots bow further).
const shot_bow = 0.15

/// A parabolic arc from a to the hoop h: a quadratic Bezier curve, whose control
/// point sits off the middle of the line on the side facing the baseline (the
/// top of the canvas), or to the left for a shot from straight in front.
fn shot(a: Point, h: Point) -> List(Point) {
  let len = distance(a, h)
  case len <. 1.0 {
    True -> [a, h]
    False -> {
      let side = perpendicular(unit(a, h))
      let side = case side.y >. 0.001 || { side.y >. -0.001 && side.x >. 0.0 } {
        True -> Point(0.0 -. side.x, 0.0 -. side.y)
        False -> side
      }
      let middle = Point({ a.x +. h.x } /. 2.0, { a.y +. h.y } /. 2.0)
      let control = move(middle, side, 2.0 *. shot_bow *. len)
      let segments = 32
      count_to(segments)
      |> list.map(fn(i) {
        let t = int.to_float(i) /. int.to_float(segments)
        let u = 1.0 -. t
        Point(
          u *. u *. a.x +. 2.0 *. u *. t *. control.x +. t *. t *. h.x,
          u *. u *. a.y +. 2.0 *. u *. t *. control.y +. t *. t *. h.y,
        )
      })
    }
  }
}

// ── Vectors ───────────────────────────────────────────────────────────────

fn distance(a: Point, b: Point) -> Float {
  let dx = b.x -. a.x
  let dy = b.y -. a.y
  let assert Ok(d) = float.square_root(dx *. dx +. dy *. dy)
  d
}

/// The unit vector from a toward b (a must not equal b).
fn unit(a: Point, b: Point) -> Point {
  let d = distance(a, b)
  Point({ b.x -. a.x } /. d, { b.y -. a.y } /. d)
}

/// v turned a quarter turn.
fn perpendicular(v: Point) -> Point {
  Point(0.0 -. v.y, v.x)
}

/// p moved by distance along the unit vector direction.
fn move(p: Point, direction: Point, distance: Float) -> Point {
  Point(p.x +. direction.x *. distance, p.y +. direction.y *. distance)
}

// ── Curves ────────────────────────────────────────────────────────────────

/// A closed circle of the given number of segments, starting and ending at its
/// top.
fn circle(centre: Point, r: Float, segments: Int) -> List(Point) {
  arc(centre, r, -0.5 *. pi, 1.5 *. pi, segments)
}

/// The points of an arc from angle `from` to angle `to` (radians, measured as
/// on the canvas: 0 points right and positive angles turn toward +y, down).
fn arc(
  centre: Point,
  r: Float,
  from: Float,
  to: Float,
  segments: Int,
) -> List(Point) {
  count_to(segments)
  |> list.map(fn(i) {
    let t = from +. { to -. from } *. int.to_float(i) /. int.to_float(segments)
    Point(centre.x +. r *. cos(t), centre.y +. r *. sin(t))
  })
}

/// [0, 1, ..., n].
fn count_to(n: Int) -> List(Int) {
  count_down(n, [])
}

fn count_down(i: Int, acc: List(Int)) -> List(Int) {
  case i < 0 {
    True -> acc
    False -> count_down(i - 1, [i, ..acc])
  }
}
