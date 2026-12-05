//# sourceMappingURL=data.mjs.map
import * as $json from "../gleam_json/gleam/json.mjs";
import * as $decode from "../gleam_stdlib/gleam/dynamic/decode.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $result from "../gleam_stdlib/gleam/result.mjs";
import {
  storageGet as storage_get,
  storageSet as storage_set,
  promptDrawingName as prompt_drawing_name,
} from "./data_ffi.mjs";
import * as $examples from "./examples.mjs";
import {
  Ok,
  Error,
  Empty as $Empty,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
} from "./gleam.mjs";

export { prompt_drawing_name, storage_get, storage_set };

export class Library extends $CustomType {
  constructor(drawings, current) {
    super();
    this.drawings = drawings;
    this.current = current;
  }
}
export const Library$Library = (drawings, current) =>
  new Library(drawings, current);
export const Library$isLibrary = (value) => value instanceof Library;
export const Library$Library$drawings = (value) => value.drawings;
export const Library$Library$0 = (value) => value.drawings;
export const Library$Library$current = (value) => value.current;
export const Library$Library$1 = (value) => value.current;

/**
 * The localStorage key that holds the library.
 * 
 * @ignore
 */
const storage_key = "animator-library";

/**
 * A library holding just the examples, with the first one open.
 */
export function default_library() {
  let _block;
  let $ = $examples.all;
  if ($ instanceof $Empty) {
    _block = "";
  } else {
    let name = $.head[0];
    _block = name;
  }
  let current = _block;
  return new Library($examples.all, current);
}

/**
 * The source of the drawing called name, if there is one.
 */
export function source_of(library, name) {
  return $list.key_find(library.drawings, name);
}

/**
 * Whether the library has a drawing called name.
 */
export function has(library, name) {
  return $result.is_ok(source_of(library, name));
}

function library_decoder() {
  let drawing = $decode.field(
    "name",
    $decode.string,
    (name) => {
      return $decode.field(
        "source",
        $decode.string,
        (source) => { return $decode.success([name, source]); },
      );
    },
  );
  return $decode.field(
    "current",
    $decode.string,
    (current) => {
      return $decode.field(
        "drawings",
        $decode.list(drawing),
        (drawings) => { return $decode.success(new Library(drawings, current)); },
      );
    },
  );
}

/**
 * The library saved in localStorage, or the examples if nothing usable is saved.
 */
export function load() {
  let _pipe = storage_get(storage_key);
  let _pipe$1 = $result.try$(
    _pipe,
    (text) => {
      let _pipe$1 = $json.parse(text, library_decoder());
      return $result.replace_error(_pipe$1, undefined);
    },
  );
  let _pipe$2 = $result.try$(
    _pipe$1,
    (library) => {
      let $ = library.drawings;
      if ($ instanceof $Empty) {
        return new Error(undefined);
      } else {
        let first = $.head[0];
        let $1 = has(library, library.current);
        if ($1) {
          return new Ok(library);
        } else {
          return new Ok(new Library(library.drawings, first));
        }
      }
    },
  );
  return $result.unwrap(_pipe$2, default_library());
}

function encode(library) {
  return $json.object(
    listPrepend(
      ["current", $json.string(library.current)],
      listPrepend(
        [
          "drawings",
          $json.array(
            library.drawings,
            (drawing) => {
              return $json.object(
                listPrepend(
                  ["name", $json.string(drawing[0])],
                  listPrepend(
                    ["source", $json.string(drawing[1])],
                    $List$Empty$const,
                  ),
                ),
              );
            },
          ),
        ],
        $List$Empty$const,
      ),
    ),
  );
}

/**
 * Save the whole library to localStorage.
 */
export function save(library) {
  return storage_set(storage_key, $json.to_string(encode(library)));
}

/**
 * The source of the open drawing ("" if somehow there is none).
 */
export function current_source(library) {
  let _pipe = source_of(library, library.current);
  return $result.unwrap(_pipe, "");
}

/**
 * Make the drawing called name the open one.
 */
export function open(library, name) {
  return new Library(library.drawings, name);
}

/**
 * Replace the open drawing's source.
 */
export function set_current_source(library, source) {
  let drawings = $list.map(
    library.drawings,
    (drawing) => {
      let $ = drawing[0] === library.current;
      if ($) {
        return [drawing[0], source];
      } else {
        return drawing;
      }
    },
  );
  return new Library(drawings, library.current);
}

/**
 * Add a drawing called name with the given source at the end of the menu and
 * open it. If one by that name already exists, it is opened unchanged instead.
 */
export function add(library, name, source) {
  let $ = has(library, name);
  if ($) {
    return open(library, name);
  } else {
    return new Library(
      $list.append(
        library.drawings,
        listPrepend([name, source], $List$Empty$const),
      ),
      name,
    );
  }
}
