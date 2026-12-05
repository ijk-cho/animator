//// Convert each shape into a list of points called a RenderPath.

import gleam/float
import gleam/list
import play.{type Piece}
import shape.{type Path, type Point, type Shape, Court, Defense, Line}

/// One path as canvas.mjs setDrawing consumes it (field by field): the
/// polyline, stroke colour/width, and the start and end times (in tenths of a second)
/// between which the reveal runs — so the renderer's clock needs no shape
/// knowledge.
pub type RenderPath {
  RenderPath(
    points: List(Point),
    thickness: Float,
    color: String,
    start: Float,
    end: Float,
  )
}

// ── The canvas (canvas.mjs) ───────────────────────────────────────────────────

/// Replace the drawing being animated in the page's
/// `<canvas id="animation-canvas">` element. If that element doesn't appear within
/// about 10 seconds, this logs an error to the browser console. This keeps the
/// current time, so a drawing that replaces a finished one appears complete. To
/// animate it from the start, also call reset_clock.
@external(javascript, "./canvas.mjs", "setDrawing")
pub fn set_drawing(paths: List(RenderPath)) -> Nil

/// Set the animation's speed, as a multiple of its normal speed: 1.0 is normal and
/// is where it starts, 0.0 pauses, and a negative rate plays it backward.
/// Time stops at the start of the drawing and when its last path finishes, so
/// playing a finished drawing again takes a call to reset_clock.
@external(javascript, "./canvas.mjs", "setSpeed")
pub fn set_speed(rate: Float) -> Nil

/// Jump the animation back to its start, where the canvas is empty.
@external(javascript, "./canvas.mjs", "resetClock")
pub fn reset_clock() -> Nil

pub fn render_path(path: Path, color: String) -> RenderPath {
  case path.shape {
    Line(a, b) ->
      RenderPath([a, b], path.thickness, color, path.start, path.end)
    // The play shapes are several strokes, which render_paths draws properly;
    // as one RenderPath they are joined into a single polyline.
    shape ->
      RenderPath(
        list.flat_map(play.pieces(shape), fn(piece) { piece.points }),
        path.thickness,
        color,
        path.start,
        path.end,
      )
  }
}

// ── The basketball play shapes (the extension) ───────────────────────────────

/// The colours render_paths draws in.
pub type Colors {
  Colors(offense: String, defense: String, court: String)
}

/// Every stroke of path as its own RenderPath, in the colour for its shape. The
/// path's window from start to end is shared out among the strokes in order, in
/// proportion to their lengths (and the gaps between them), so they are drawn
/// one after another at a steady pen speed. A path with end <= start still
/// appears complete at once.
pub fn render_paths(path: Path, colors: Colors) -> List(RenderPath) {
  let color = color_of(path.shape, colors)
  let pieces = play.pieces(path.shape)
  let total =
    list.fold(pieces, 0.0, fn(sum, piece) {
      sum +. piece.gap +. length(piece.points)
    })
  let duration = path.end -. path.start
  case duration <=. 0.0 || total <=. 0.0 {
    True ->
      list.map(pieces, fn(piece) {
        RenderPath(piece.points, path.thickness, color, path.start, path.end)
      })
    False -> {
      let time_at = fn(distance) { path.start +. duration *. distance /. total }
      let #(_, rendered) =
        list.map_fold(pieces, 0.0, fn(travelled, piece: Piece) {
          let from = travelled +. piece.gap
          let to = from +. length(piece.points)
          #(
            to,
            RenderPath(
              piece.points,
              path.thickness,
              color,
              time_at(from),
              time_at(to),
            ),
          )
        })
      rendered
    }
  }
}

fn color_of(shape: Shape, colors: Colors) -> String {
  case shape {
    // The court keeps its own colour, even inside Defense.
    Court | Defense(Court) -> colors.court
    Defense(_) -> colors.defense
    _ -> colors.offense
  }
}

// The length of a polyline.
fn length(points: List(Point)) -> Float {
  case points {
    [a, b, ..rest] -> distance(a, b) +. length([b, ..rest])
    _ -> 0.0
  }
}

fn distance(a: Point, b: Point) -> Float {
  let dx = b.x -. a.x
  let dy = b.y -. a.y
  let assert Ok(d) = float.square_root(dx *. dx +. dy *. dy)
  d
}
