//// The drawing Path types produced by the evaluator and rendered by the
//// animator.
////
//// The canvas maps a 1000-wide box centred on the origin onto its full size, and
//// x, y, and thickness are all in those units.

/// A point in world coordinates.
pub type Point {
  Point(x: Float, y: Float)
}

pub type Shape {
  Line(start: Point, end: Point)
  // ── Basketball play shapes (see extension.txt and play.gleam) ──
  // A half court with its hoop at (0, -330).
  Court
  // A circle at position with number written inside it.
  Player(position: Point, number: Int)
  // Any shape, drawn in the defense colour (and a Player's number gets an X).
  Defense(shape: Shape)
  // A zigzag from start to end.
  Dribble(start: Point, end: Point)
  // A dashed line from start to end with an arrowhead at end.
  Pass(start: Point, end: Point)
  // A line from start to end finished by a bar across it at end, like a T.
  Screen(start: Point, end: Point)
  // A parabolic arc from the shooter at start to hoop.
  Shot(start: Point, hoop: Point)
}

pub type Path {
  // start and end are the times (in tenths of a second) between which the path is
  // drawn: the reveal runs linearly from nothing at start to the complete shape at
  // end. A path with end <= start appears complete the moment it starts.
  Path(shape: Shape, start: Float, end: Float, thickness: Float)
}
