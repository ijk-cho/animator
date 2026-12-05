//# sourceMappingURL=app.mjs.map
import * as $float from "../gleam_stdlib/gleam/float.mjs";
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $option from "../gleam_stdlib/gleam/option.mjs";
import { Some, Option$None$const } from "../gleam_stdlib/gleam/option.mjs";
import * as $result from "../gleam_stdlib/gleam/result.mjs";
import * as $lustre from "../lustre/lustre.mjs";
import * as $attr from "../lustre/lustre/attribute.mjs";
import * as $effect from "../lustre/lustre/effect.mjs";
import * as $element from "../lustre/lustre/element.mjs";
import * as $html from "../lustre/lustre/element/html.mjs";
import * as $keyed from "../lustre/lustre/element/keyed.mjs";
import * as $event from "../lustre/lustre/event.mjs";
import * as $builtins from "./builtins.mjs";
import * as $data from "./data.mjs";
import * as $drawing from "./drawing.mjs";
import * as $editor from "./editor.mjs";
import * as $errors from "./errors.mjs";
import {
  Ok,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
  makeError,
} from "./gleam.mjs";
import * as $parser from "./parser.mjs";
import * as $render from "./render.mjs";
import * as $shape from "./shape.mjs";

const FILEPATH = "src/app.gleam";

export class Model extends $CustomType {
  constructor(library, source, menu_version, code_open, error, shape_slider, speed) {
    super();
    this.library = library;
    this.source = source;
    this.menu_version = menu_version;
    this.code_open = code_open;
    this.error = error;
    this.shape_slider = shape_slider;
    this.speed = speed;
  }
}
export const Model$Model = (library, source, menu_version, code_open, error, shape_slider, speed) =>
  new Model(library, source, menu_version, code_open, error, shape_slider, speed);
export const Model$isModel = (value) => value instanceof Model;
export const Model$Model$library = (value) => value.library;
export const Model$Model$0 = (value) => value.library;
export const Model$Model$source = (value) => value.source;
export const Model$Model$1 = (value) => value.source;
export const Model$Model$menu_version = (value) => value.menu_version;
export const Model$Model$2 = (value) => value.menu_version;
export const Model$Model$code_open = (value) => value.code_open;
export const Model$Model$3 = (value) => value.code_open;
export const Model$Model$error = (value) => value.error;
export const Model$Model$4 = (value) => value.error;
export const Model$Model$shape_slider = (value) => value.shape_slider;
export const Model$Model$5 = (value) => value.shape_slider;
export const Model$Model$speed = (value) => value.speed;
export const Model$Model$6 = (value) => value.speed;

export class SetCode extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetCode = ($0) => new SetCode($0);
export const Msg$isSetCode = (value) => value instanceof SetCode;
export const Msg$SetCode$0 = (value) => value[0];

export class SelectDrawing extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SelectDrawing = ($0) => new SelectDrawing($0);
export const Msg$isSelectDrawing = (value) => value instanceof SelectDrawing;
export const Msg$SelectDrawing$0 = (value) => value[0];

export class NameNewDrawing extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$NameNewDrawing = ($0) => new NameNewDrawing($0);
export const Msg$isNameNewDrawing = (value) => value instanceof NameNewDrawing;
export const Msg$NameNewDrawing$0 = (value) => value[0];

export class SetShapeSlider extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetShapeSlider = ($0) => new SetShapeSlider($0);
export const Msg$isSetShapeSlider = (value) => value instanceof SetShapeSlider;
export const Msg$SetShapeSlider$0 = (value) => value[0];

export class SetSpeed extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetSpeed = ($0) => new SetSpeed($0);
export const Msg$isSetSpeed = (value) => value instanceof SetSpeed;
export const Msg$SetSpeed$0 = (value) => value[0];

export class ToggleCode extends $CustomType {}
export const Msg$ToggleCode$const = new ToggleCode();
export const Msg$ToggleCode = () => Msg$ToggleCode$const;
export const Msg$isToggleCode = (value) => value instanceof ToggleCode;

const shape_start = 10;

/**
 * The colours paths are drawn in: the offense (and every plain Line), the
 * defense, and the court.
 * 
 * @ignore
 */
const colors = /* @__PURE__ */ new $render.Colors(
  "#e8d8b0",
  "#ff6b6b",
  "#4a5a8a",
);

/**
 * The code a new drawing starts with.
 * 
 * @ignore
 */
const default_code = "fn draw(shape_slider: Int) -> List(Path) {\n  [Path(Line(Point(0, 0), Point(100, 100)), 0, 10, 2)]\n}\n";

const speed_step = 0.1;

const speed_max = 2.0;

/**
 * The speed slider's range, as multiples of normal speed. Negative values play
 * the drawing backward.
 * 
 * @ignore
 */
const speed_min = -2.0;

const shape_max = 100;

/**
 * The shape slider's range and starting value, passed to draw.
 * 
 * @ignore
 */
const shape_min = 0;

/**
 * Your app's public address, once you've deployed it in Problem 13, such as
 * "https://your-username.github.io/animator/".
 */
export const public_url = "https://ijk-cho.github.io/animator/";

/**
 * Set to True if you would like your app's URL included in the course gallery.
 */
export const include_app_in_gallery = false;

/**
 * A link to your video from Problem 14, which anyone with the link can watch.
 */
export const video_url = "";

/**
 * Set to True if you would like your video included in the course gallery.
 */
export const include_video_in_gallery = false;

function show_drawing(paths) {
  return $effect.from(
    (_) => {
      let _pipe = paths;
      let _pipe$1 = $list.flat_map(
        _pipe,
        (_capture) => { return $render.render_paths(_capture, colors); },
      );
      return $render.set_drawing(_pipe$1);
    },
  );
}

function run_source(shape_slider, source) {
  let $ = $parser.parse_program(source, $builtins.global_frame());
  if ($ instanceof Ok) {
    let program = $[0];
    let _pipe = $drawing.try_draw(shape_slider, program);
    return $result.map_error(_pipe, $errors.error_message);
  } else {
    return $;
  }
}

function open_drawing(model) {
  let source = $data.current_source(model.library);
  let model$1 = new Model(
    model.library,
    source,
    model.menu_version,
    model.code_open,
    model.error,
    model.shape_slider,
    model.speed,
  );
  let restart = $effect.from((_) => { return $render.reset_clock(); });
  let mount = $editor.mount(source, (var0) => { return new SetCode(var0); });
  let $ = run_source(model$1.shape_slider, source);
  if ($ instanceof Ok) {
    let paths = $[0];
    return [
      new Model(
        model$1.library,
        model$1.source,
        model$1.menu_version,
        model$1.code_open,
        Option$None$const,
        model$1.shape_slider,
        model$1.speed,
      ),
      $effect.batch(
        listPrepend(
          mount,
          listPrepend(
            restart,
            listPrepend(show_drawing(paths), $List$Empty$const),
          ),
        ),
      ),
    ];
  } else {
    let msg = $[0];
    return [
      new Model(
        model$1.library,
        model$1.source,
        model$1.menu_version,
        model$1.code_open,
        new Some(msg),
        model$1.shape_slider,
        model$1.speed,
      ),
      $effect.batch(
        listPrepend(
          mount,
          listPrepend(
            restart,
            listPrepend(show_drawing($List$Empty$const), $List$Empty$const),
          ),
        ),
      ),
    ];
  }
}

export function init(_) {
  let library = $data.load();
  return open_drawing(
    new Model(library, "", 0, true, Option$None$const, shape_start, 1.0),
  );
}

function parse_number(text) {
  let $ = $float.parse(text);
  if ($ instanceof Ok) {
    return $;
  } else {
    let _pipe = $int.parse(text);
    return $result.map(_pipe, $int.to_float);
  }
}

function redraw(model) {
  let $ = run_source(model.shape_slider, model.source);
  if ($ instanceof Ok) {
    let paths = $[0];
    return [
      new Model(
        model.library,
        model.source,
        model.menu_version,
        model.code_open,
        Option$None$const,
        model.shape_slider,
        model.speed,
      ),
      show_drawing(paths),
    ];
  } else {
    let msg = $[0];
    return [
      new Model(
        model.library,
        model.source,
        model.menu_version,
        model.code_open,
        new Some(msg),
        model.shape_slider,
        model.speed,
      ),
      $effect.none(),
    ];
  }
}

function save(library) {
  return $effect.from((_) => { return $data.save(library); });
}

function switch_to(model, library) {
  let $ = open_drawing(
    new Model(
      library,
      model.source,
      model.menu_version,
      model.code_open,
      model.error,
      model.shape_slider,
      model.speed,
    ),
  );
  let model$1 = $[0];
  let effects = $[1];
  return [
    model$1,
    $effect.batch(
      listPrepend(save(library), listPrepend(effects, $List$Empty$const)),
    ),
  ];
}

export function update(model, msg) {
  if (msg instanceof SetCode) {
    let text = msg[0];
    let library = $data.set_current_source(model.library, text);
    let $ = redraw(
      new Model(
        library,
        text,
        model.menu_version,
        model.code_open,
        model.error,
        model.shape_slider,
        model.speed,
      ),
    );
    let model$1 = $[0];
    let effects = $[1];
    return [
      model$1,
      $effect.batch(
        listPrepend(save(library), listPrepend(effects, $List$Empty$const)),
      ),
    ];
  } else if (msg instanceof SelectDrawing) {
    let $ = msg[0];
    if ($ === "") {
      return [
        model,
        $effect.from(
          (dispatch) => {
            return dispatch(new NameNewDrawing($data.prompt_drawing_name()));
          },
        ),
      ];
    } else {
      let name = $;
      let $1 = $data.has(model.library, name);
      if ($1) {
        return switch_to(model, $data.open(model.library, name));
      } else {
        return [model, $effect.none()];
      }
    }
  } else if (msg instanceof NameNewDrawing) {
    let $ = msg[0];
    if ($ === "") {
      return [
        new Model(
          model.library,
          model.source,
          model.menu_version + 1,
          model.code_open,
          model.error,
          model.shape_slider,
          model.speed,
        ),
        $effect.none(),
      ];
    } else {
      let name = $;
      return switch_to(model, $data.add(model.library, name, default_code));
    }
  } else if (msg instanceof SetShapeSlider) {
    let text = msg[0];
    let $ = $int.parse(text);
    if ($ instanceof Ok) {
      let n = $[0];
      return redraw(
        new Model(
          model.library,
          model.source,
          model.menu_version,
          model.code_open,
          model.error,
          n,
          model.speed,
        ),
      );
    } else {
      return [model, $effect.none()];
    }
  } else if (msg instanceof SetSpeed) {
    let text = msg[0];
    let $ = parse_number(text);
    if ($ instanceof Ok) {
      let rate = $[0];
      return [
        new Model(
          model.library,
          model.source,
          model.menu_version,
          model.code_open,
          model.error,
          model.shape_slider,
          rate,
        ),
        $effect.from((_) => { return $render.set_speed(rate); }),
      ];
    } else {
      return [model, $effect.none()];
    }
  } else {
    return [
      new Model(
        model.library,
        model.source,
        model.menu_version,
        !model.code_open,
        model.error,
        model.shape_slider,
        model.speed,
      ),
      $effect.none(),
    ];
  }
}

function format_speed(speed) {
  return $float.to_string($float.to_precision(speed, 1)) + "×";
}

function view_slider(label, test_id, min, max, step, value, shown, on_input) {
  return $html.label(
    listPrepend($attr.class$("control"), $List$Empty$const),
    listPrepend(
      $html.span(
        listPrepend($attr.class$("control-label"), $List$Empty$const),
        listPrepend($html.text(label), $List$Empty$const),
      ),
      listPrepend(
        $html.input(
          listPrepend(
            $attr.type_("range"),
            listPrepend(
              $attr.class$("control-slider"),
              listPrepend(
                $attr.attribute("data-test-id", test_id),
                listPrepend(
                  $attr.min(min),
                  listPrepend(
                    $attr.max(max),
                    listPrepend(
                      $attr.step(step),
                      listPrepend(
                        $attr.value(value),
                        listPrepend(
                          $event.on_input(on_input),
                          $List$Empty$const,
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
        listPrepend(
          $html.span(
            listPrepend($attr.class$("control-value"), $List$Empty$const),
            listPrepend($html.text(shown), $List$Empty$const),
          ),
          $List$Empty$const,
        ),
      ),
    ),
  );
}

function keyed_by(key, make) {
  return $keyed.fragment(listPrepend([key, make()], $List$Empty$const));
}

function view_drawing_select(library, version) {
  let drawing_options = $list.map(
    library.drawings,
    (drawing) => {
      let name = drawing[0];
      return $html.option(
        listPrepend(
          $attr.value(name),
          listPrepend(
            $attr.selected(name === library.current),
            $List$Empty$const,
          ),
        ),
        name,
      );
    },
  );
  return keyed_by(
    $int.to_string(version),
    () => {
      return $html.select(
        listPrepend(
          $attr.class$("drawing-select"),
          listPrepend(
            $attr.attribute("data-test-id", "drawing-select"),
            listPrepend(
              $attr.attribute("title", "Drawing"),
              listPrepend(
                $event.on_change((var0) => { return new SelectDrawing(var0); }),
                $List$Empty$const,
              ),
            ),
          ),
        ),
        $list.append(
          drawing_options,
          listPrepend(
            $html.option(
              listPrepend(
                $attr.value(""),
                listPrepend($attr.selected(false), $List$Empty$const),
              ),
              "+ New drawing…",
            ),
            $List$Empty$const,
          ),
        ),
      );
    },
  );
}

function view_controls(model) {
  return $html.div(
    listPrepend($attr.class$("controls"), $List$Empty$const),
    listPrepend(
      view_drawing_select(model.library, model.menu_version),
      listPrepend(
        view_slider(
          "shape_slider",
          "shape-slider",
          $int.to_string(shape_min),
          $int.to_string(shape_max),
          "1",
          $int.to_string(model.shape_slider),
          $int.to_string(model.shape_slider),
          (var0) => { return new SetShapeSlider(var0); },
        ),
        listPrepend(
          view_slider(
            "speed",
            "speed-slider",
            $float.to_string(speed_min),
            $float.to_string(speed_max),
            $float.to_string(speed_step),
            $float.to_string(model.speed),
            format_speed(model.speed),
            (var0) => { return new SetSpeed(var0); },
          ),
          $List$Empty$const,
        ),
      ),
    ),
  );
}

function view_error(error) {
  if (error instanceof Some) {
    let msg = error[0];
    return $html.div(
      listPrepend(
        $attr.class$("error-banner"),
        listPrepend($attr.role("alert"), $List$Empty$const),
      ),
      listPrepend(
        $html.span(
          listPrepend($attr.class$("error-label"), $List$Empty$const),
          listPrepend($html.text("Error"), $List$Empty$const),
        ),
        listPrepend(
          $html.pre(
            listPrepend($attr.class$("error-message"), $List$Empty$const),
            listPrepend($html.text(msg), $List$Empty$const),
          ),
          $List$Empty$const,
        ),
      ),
    );
  } else {
    return $element.none();
  }
}

function view_reveal_code(model) {
  let $ = model.code_open;
  if ($) {
    return $element.none();
  } else {
    return $html.button(
      listPrepend(
        $attr.class$("icon-btn reveal-code"),
        listPrepend(
          $attr.attribute("title", "Show code"),
          listPrepend($event.on_click(Msg$ToggleCode$const), $List$Empty$const),
        ),
      ),
      listPrepend($html.text("⟩"), $List$Empty$const),
    );
  }
}

function view_anim(model) {
  let _block;
  let $ = model.error;
  if ($ instanceof Some) {
    _block = "canvas stale";
  } else {
    _block = "canvas";
  }
  let canvas_class = _block;
  return $html.div(
    listPrepend($attr.class$("canvas-area"), $List$Empty$const),
    listPrepend(
      $html.div(
        listPrepend($attr.class$("stage"), $List$Empty$const),
        listPrepend(
          view_reveal_code(model),
          listPrepend(
            $html.canvas(
              listPrepend(
                $attr.id("animation-canvas"),
                listPrepend($attr.class$(canvas_class), $List$Empty$const),
              ),
            ),
            listPrepend(view_error(model.error), $List$Empty$const),
          ),
        ),
      ),
      listPrepend(view_controls(model), $List$Empty$const),
    ),
  );
}

export function view(model) {
  let _block;
  let $ = model.code_open;
  if ($) {
    _block = "app";
  } else {
    _block = "app code-hidden";
  }
  let app_class = _block;
  return $html.div(
    listPrepend($attr.class$(app_class), $List$Empty$const),
    listPrepend(
      $html.div(
        listPrepend($attr.class$("code-col"), $List$Empty$const),
        listPrepend($editor.view_panel(Msg$ToggleCode$const), $List$Empty$const),
      ),
      listPrepend(view_anim(model), $List$Empty$const),
    ),
  );
}

export function main() {
  let app = $lustre.application(init, update, view);
  let $ = $lustre.start(app, "#app", undefined);
  if (!($ instanceof Ok)) {
    throw makeError(
      "let_assert",
      FILEPATH,
      "app",
      408,
      "main",
      "Pattern match failed, no pattern matched the value.",
      {
        value: $,
        start: 13639,
        end: 13688,
        pattern_start: 13650,
        pattern_end: 13655
      }
    )
  }
  return undefined;
}
