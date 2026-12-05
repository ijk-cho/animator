//// Animator -- an application for program-generated drawings.

import builtins
import data.{type Library}
import drawing
import editor
import errors
import gleam/float
import gleam/int
import gleam/list
import gleam/option.{type Option, None, Some}
import gleam/result
import lustre
import lustre/attribute as attr
import lustre/effect.{type Effect}
import lustre/element.{type Element}
import lustre/element/html
import lustre/element/keyed
import lustre/event
import parser
import render
import shape.{type Path}

/// Your app's public address, once you've deployed it in Problem 13, such as
/// "https://your-username.github.io/animator/".
pub const public_url = "https://ijk-cho.github.io/animator/"

/// Set to True if you would like your app's URL included in the course gallery.
pub const include_app_in_gallery = False

/// A link to your video from Problem 14, which anyone with the link can watch.
pub const video_url = ""

/// Set to True if you would like your video included in the course gallery.
pub const include_video_in_gallery = False

/// The code a new drawing starts with.
const default_code = "fn draw(shape_slider: Int) -> List(Path) {\n  [Path(Line(Point(0, 0), Point(100, 100)), 0, 10, 2)]\n}\n"

/// The colours paths are drawn in: the offense (and every plain Line), the
/// defense, and the court.
const colors = render.Colors(
  offense: "#e8d8b0",
  defense: "#ff6b6b",
  court: "#4a5a8a",
)

/// The shape slider's range and starting value, passed to draw.
const shape_min = 0

const shape_max = 100

const shape_start = 10

/// The speed slider's range, as multiples of normal speed. Negative values play
/// the drawing backward.
const speed_min = -2.0

const speed_max = 2.0

const speed_step = 0.1

// ── Model ──────────────────────────────────────────────────────────────────────

pub type Model {
  Model(
    // The saved drawings and which one is open.
    library: Library,
    // The code in the editor: the open drawing's source.
    source: String,
    // Bumped to rebuild the drawing menu, so that it shows the open drawing
    // again after the user picks "New drawing…" and then cancels.
    menu_version: Int,
    // Whether the code editor is shown.
    code_open: Bool,
    // Why the current code can't be drawn, if it can't. While this is set, the
    // canvas keeps showing the last drawing that worked.
    error: Option(String),
    // The value passed to draw.
    shape_slider: Int,
    // The animation's speed, as a multiple of normal speed.
    speed: Float,
  )
}

pub type Msg {
  SetCode(String)

  // Drawing library
  // The drawing menu's new value: a drawing's name, or "" for a new drawing.
  SelectDrawing(String)
  // The name typed for a new drawing ("" if the user cancelled).
  NameNewDrawing(String)

  // Control panel
  SetShapeSlider(String)
  SetSpeed(String)

  // Layout controls
  ToggleCode
}

// ── Init ───────────────────────────────────────────────────────────────────────

pub fn init(_flags: Nil) -> #(Model, Effect(Msg)) {
  // Reopen the library and drawing from the last visit, or start with the
  // examples.
  let library = data.load()
  open_drawing(Model(
    library: library,
    source: "",
    menu_version: 0,
    code_open: True,
    error: None,
    shape_slider: shape_start,
    speed: 1.0,
  ))
}

// Parse and evaluate a draw function at the given shape-slider value, returning
// the rendered paths on success, or a human-readable message on failure.
fn run_source(shape_slider: Int, source: String) -> Result(List(Path), String) {
  case parser.parse_program(source, builtins.global_frame()) {
    Error(msg) -> Error(msg)
    Ok(program) ->
      drawing.try_draw(shape_slider, program)
      // Convert Error(EvalError) to Error(String) with a useful error message.
      |> result.map_error(errors.error_message)
  }
}

// ── Update ─────────────────────────────────────────────────────────────────────

pub fn update(model: Model, msg: Msg) -> #(Model, Effect(Msg)) {
  case msg {
    ToggleCode -> #(Model(..model, code_open: !model.code_open), effect.none())

    // After each keystroke in the editor, evaluate user code and report errors.
    // The clock keeps running across edits, so changing a finished drawing
    // shows the new one complete rather than starting over.
    // Every edit is saved, so reloading the page loses nothing.
    SetCode(text) -> {
      let library = data.set_current_source(model.library, text)
      let #(model, effects) =
        redraw(Model(..model, library: library, source: text))
      #(model, effect.batch([save(library), effects]))
    }

    // "" is the menu's "New drawing…" option: ask for a name first.
    SelectDrawing("") -> #(
      model,
      effect.from(fn(dispatch) {
        dispatch(NameNewDrawing(data.prompt_drawing_name()))
      }),
    )
    SelectDrawing(name) ->
      case data.has(model.library, name) {
        True -> switch_to(model, data.open(model.library, name))
        False -> #(model, effect.none())
      }

    // Cancelled: stay on the open drawing, and put the menu back on it.
    NameNewDrawing("") -> #(
      Model(..model, menu_version: model.menu_version + 1),
      effect.none(),
    )
    NameNewDrawing(name) ->
      switch_to(model, data.add(model.library, name, default_code))

    // Moving the shape slider redraws at the new value, on the same clock.
    SetShapeSlider(text) ->
      case int.parse(text) {
        Ok(n) -> redraw(Model(..model, shape_slider: n))
        Error(Nil) -> #(model, effect.none())
      }

    SetSpeed(text) ->
      case parse_number(text) {
        Ok(rate) -> #(
          Model(..model, speed: rate),
          effect.from(fn(_dispatch) { render.set_speed(rate) }),
        )
        Error(Nil) -> #(model, effect.none())
      }
  }
}

// Save the library, then open its current drawing.
fn switch_to(model: Model, library: Library) -> #(Model, Effect(Msg)) {
  let #(model, effects) = open_drawing(Model(..model, library: library))
  #(model, effect.batch([save(library), effects]))
}

// Show the library's current drawing: put its code in the editor and animate
// it from the start. Code that can't be drawn shows its error and an empty
// canvas, rather than whatever drawing was showing before.
fn open_drawing(model: Model) -> #(Model, Effect(Msg)) {
  let source = data.current_source(model.library)
  let model = Model(..model, source: source)
  let restart = effect.from(fn(_dispatch) { render.reset_clock() })
  let mount = editor.mount(source, SetCode)
  case run_source(model.shape_slider, source) {
    Ok(paths) -> #(
      Model(..model, error: None),
      effect.batch([mount, restart, show_drawing(paths)]),
    )
    Error(msg) -> #(
      Model(..model, error: Some(msg)),
      effect.batch([mount, restart, show_drawing([])]),
    )
  }
}

fn save(library: Library) -> Effect(Msg) {
  effect.from(fn(_dispatch) { data.save(library) })
}

// Run the current code at the current shape-slider value. On success animate the
// result; on failure (parse or evaluation) keep the last good drawing and show
// the error.
fn redraw(model: Model) -> #(Model, Effect(Msg)) {
  case run_source(model.shape_slider, model.source) {
    Ok(paths) -> #(Model(..model, error: None), show_drawing(paths))
    Error(msg) -> #(Model(..model, error: Some(msg)), effect.none())
  }
}

// A range input's value as a Float. Whole values arrive as "1" rather than
// "1.0", which float.parse rejects.
fn parse_number(text: String) -> Result(Float, Nil) {
  case float.parse(text) {
    Ok(x) -> Ok(x)
    Error(Nil) -> int.parse(text) |> result.map(int.to_float)
  }
}

// Hand the paths to the canvas to animate.
fn show_drawing(paths: List(Path)) -> Effect(Msg) {
  effect.from(fn(_dispatch) {
    paths
    |> list.flat_map(render.render_paths(_, colors))
    |> render.set_drawing
  })
}

// ── View ──────────────────────────────────────────────────────────────────
//
// Two side-by-side panes: the code editor on the left and its rendered output on
// the right. The code column can be hidden to expand the right pane.

pub fn view(model: Model) -> Element(Msg) {
  let app_class = case model.code_open {
    True -> "app"
    False -> "app code-hidden"
  }
  // The code column still exists even when hidden (CSS collapses it) so the
  // mounted CodeMirror editor keeps its state across show/hide.
  html.div([attr.class(app_class)], [
    html.div([attr.class("code-col")], [
      editor.view_panel(ToggleCode),
    ]),
    view_anim(model),
  ])
}

fn view_anim(model: Model) -> Element(Msg) {
  let canvas_class = case model.error {
    None -> "canvas"
    Some(_) -> "canvas stale"
  }
  html.div([attr.class("canvas-area")], [
    html.div([attr.class("stage")], [
      view_reveal_code(model),
      html.canvas([attr.id("animation-canvas"), attr.class(canvas_class)]),
      view_error(model.error),
    ]),
    view_controls(model),
  ])
}

// The control panel under the canvas: the drawing menu and the shape and speed
// sliders.
fn view_controls(model: Model) -> Element(Msg) {
  html.div([attr.class("controls")], [
    view_drawing_select(model.library, model.menu_version),
    view_slider(
      label: "shape_slider",
      test_id: "shape-slider",
      min: int.to_string(shape_min),
      max: int.to_string(shape_max),
      step: "1",
      value: int.to_string(model.shape_slider),
      shown: int.to_string(model.shape_slider),
      on_input: SetShapeSlider,
    ),
    view_slider(
      label: "speed",
      test_id: "speed-slider",
      min: float.to_string(speed_min),
      max: float.to_string(speed_max),
      step: float.to_string(speed_step),
      value: float.to_string(model.speed),
      shown: format_speed(model.speed),
      on_input: SetSpeed,
    ),
  ])
}

// The menu of saved drawings, ending with an option to make a new one.
//
// The browser, not the model, tracks which option a <select> shows, so after a
// cancelled "New drawing…" the menu still shows that option even though the
// model hasn't changed. Keying it on menu_version makes Lustre replace it with a
// fresh one showing the open drawing.
fn view_drawing_select(library: Library, version: Int) -> Element(Msg) {
  let drawing_options =
    list.map(library.drawings, fn(drawing) {
      let name = drawing.0
      html.option(
        [attr.value(name), attr.selected(name == library.current)],
        name,
      )
    })
  use <- keyed_by(int.to_string(version))
  html.select(
    [
      attr.class("drawing-select"),
      attr.attribute("data-test-id", "drawing-select"),
      attr.attribute("title", "Drawing"),
      event.on_change(SelectDrawing),
    ],
    list.append(drawing_options, [
      html.option([attr.value(""), attr.selected(False)], "+ New drawing…"),
    ]),
  )
}

// The element that make returns, replaced whenever key changes.
fn keyed_by(key: String, make: fn() -> Element(Msg)) -> Element(Msg) {
  keyed.fragment([#(key, make())])
}

fn view_slider(
  label label: String,
  test_id test_id: String,
  min min: String,
  max max: String,
  step step: String,
  value value: String,
  shown shown: String,
  on_input on_input: fn(String) -> Msg,
) -> Element(Msg) {
  html.label([attr.class("control")], [
    html.span([attr.class("control-label")], [html.text(label)]),
    html.input([
      attr.type_("range"),
      attr.class("control-slider"),
      attr.attribute("data-test-id", test_id),
      attr.min(min),
      attr.max(max),
      attr.step(step),
      attr.value(value),
      event.on_input(on_input),
    ]),
    html.span([attr.class("control-value")], [html.text(shown)]),
  ])
}

// The speed to one decimal place, e.g. "-0.5×", so float rounding never shows.
fn format_speed(speed: Float) -> String {
  float.to_string(float.to_precision(speed, 1)) <> "×"
}

// A banner over the bottom of the canvas explaining why the code can't be drawn.
fn view_error(error: Option(String)) -> Element(Msg) {
  case error {
    None -> element.none()
    Some(msg) ->
      html.div([attr.class("error-banner"), attr.role("alert")], [
        html.span([attr.class("error-label")], [html.text("Error")]),
        html.pre([attr.class("error-message")], [html.text(msg)]),
      ])
  }
}

// The button that brings the code column back, overlaid on the top-left of the
// right pane. Nothing is rendered while the column is already showing (its own
// header holds the button that hides it).
fn view_reveal_code(model: Model) -> Element(Msg) {
  case model.code_open {
    True -> element.none()
    False ->
      html.button(
        [
          attr.class("icon-btn reveal-code"),
          attr.attribute("title", "Show code"),
          event.on_click(ToggleCode),
        ],
        [html.text("⟩")],
      )
  }
}

// ── Main ───────────────────────────────────────────────────────────────────────

pub fn main() -> Nil {
  let app = lustre.application(init, update, view)
  let assert Ok(_) = lustre.start(app, "#app", Nil)
  Nil
}
