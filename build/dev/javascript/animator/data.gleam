//// The library of saved drawings. A drawing is a name and the source of its draw
//// function.
////
//// The whole library is kept in localStorage under one key, as JSON:
////
////     {"current": "tree", "drawings": [{"name": "fan", "source": "fn draw..."}, ...]}
////
//// Each drawing's source is stored as a JSON string, so the code the user typed
//// appears in storage as text.

import examples
import gleam/dynamic/decode
import gleam/json
import gleam/list
import gleam/result

/// The localStorage key that holds the library.
const storage_key = "animator-library"

/// The saved drawings, in the order they appear in the menu, and the name of the
/// one that is open.
pub type Library {
  Library(drawings: List(#(String, String)), current: String)
}

/// A library holding just the examples, with the first one open.
pub fn default_library() -> Library {
  let current = case examples.all {
    [#(name, _), ..] -> name
    [] -> ""
  }
  Library(drawings: examples.all, current: current)
}

/// The library saved in localStorage, or the examples if nothing usable is saved.
pub fn load() -> Library {
  storage_get(storage_key)
  |> result.try(fn(text) {
    json.parse(text, library_decoder()) |> result.replace_error(Nil)
  })
  |> result.try(fn(library) {
    case library.drawings {
      [] -> Error(Nil)
      [#(first, _), ..] ->
        // If the open drawing has gone missing, open the first one instead.
        case has(library, library.current) {
          True -> Ok(library)
          False -> Ok(Library(..library, current: first))
        }
    }
  })
  |> result.unwrap(default_library())
}

/// Save the whole library to localStorage.
pub fn save(library: Library) -> Nil {
  storage_set(storage_key, json.to_string(encode(library)))
}

/// The source of the drawing called name, if there is one.
pub fn source_of(library: Library, name: String) -> Result(String, Nil) {
  list.key_find(library.drawings, name)
}

/// The source of the open drawing ("" if somehow there is none).
pub fn current_source(library: Library) -> String {
  source_of(library, library.current) |> result.unwrap("")
}

/// Whether the library has a drawing called name.
pub fn has(library: Library, name: String) -> Bool {
  result.is_ok(source_of(library, name))
}

/// Make the drawing called name the open one.
pub fn open(library: Library, name: String) -> Library {
  Library(..library, current: name)
}

/// Replace the open drawing's source.
pub fn set_current_source(library: Library, source: String) -> Library {
  let drawings =
    list.map(library.drawings, fn(drawing) {
      case drawing.0 == library.current {
        True -> #(drawing.0, source)
        False -> drawing
      }
    })
  Library(..library, drawings: drawings)
}

/// Add a drawing called name with the given source at the end of the menu and
/// open it. If one by that name already exists, it is opened unchanged instead.
pub fn add(library: Library, name: String, source: String) -> Library {
  case has(library, name) {
    True -> open(library, name)
    False ->
      Library(
        drawings: list.append(library.drawings, [#(name, source)]),
        current: name,
      )
  }
}

fn encode(library: Library) -> json.Json {
  json.object([
    #("current", json.string(library.current)),
    #(
      "drawings",
      json.array(library.drawings, fn(drawing) {
        json.object([
          #("name", json.string(drawing.0)),
          #("source", json.string(drawing.1)),
        ])
      }),
    ),
  ])
}

fn library_decoder() -> decode.Decoder(Library) {
  let drawing = {
    use name <- decode.field("name", decode.string)
    use source <- decode.field("source", decode.string)
    decode.success(#(name, source))
  }
  use current <- decode.field("current", decode.string)
  use drawings <- decode.field("drawings", decode.list(drawing))
  decode.success(Library(drawings: drawings, current: current))
}

// ── localStorage (data_ffi.mjs) ───────────────────────────────────────────────

/// The string stored in localStorage under key, or an Error if there isn't one.
@external(javascript, "./data_ffi.mjs", "storageGet")
pub fn storage_get(key: String) -> Result(String, Nil)

/// Store value in localStorage under key, replacing anything already there. If that
/// isn't possible, this logs the reason to the browser console.
@external(javascript, "./data_ffi.mjs", "storageSet")
pub fn storage_set(key: String, value: String) -> Nil

// ── The new-drawing prompt (data_ffi.mjs) ─────────────────────────────────────

/// Prompt the user to name a new drawing; "" (empty string) means they
/// cancelled or left it blank.
@external(javascript, "./data_ffi.mjs", "promptDrawingName")
pub fn prompt_drawing_name() -> String
