# Stand-in Xtras for Shockwave games

Xtras are Director's add-ons. A Shockwave game that asks for an Xtra DirPlayer
doesn't have stops with "Xtra … not found". The Xtras here exist only so those
games can carry on. `server/get-dirplayer.sh` copies each `*.wasm` here into
`vendor/dirplayer/`, where DirPlayer looks for an Xtra as `<name>.wasm`.

| File | Stands in for | Used by | What it does |
|---|---|---|---|
| `joystick.wasm` | Joystick Xtra (`Joystick.x32`) | Runner HD | Answers every call with 0: no joystick, no buttons. Players use the keyboard |

## Rebuilding

The `.wasm` files are committed, so this is only needed after changing the
source. Each Xtra is a small Rust project (`joystick/`) built with DirPlayer's
Xtra SDK, copied into `xtra-sdk/` from dirplayer-rs commit 68376fbb (GPL-3.0).

You need Xcode's command-line tools (`xcode-select --install`) and a native
Rust toolchain with the WebAssembly target. On an Apple Silicon Mac where
rustup itself is the Intel build, install the native one alongside it and run
its cargo directly, so Apple's linker runs natively too:

```sh
rustup toolchain install stable-aarch64-apple-darwin --profile minimal \
  --target wasm32-unknown-unknown --force-non-host
cd shockwave-xtras/joystick
T=~/.rustup/toolchains/stable-aarch64-apple-darwin/bin
arch -arm64 env PATH="$T:/usr/bin:/bin" RUSTC="$T/rustc" \
  "$T/cargo" build --release --target wasm32-unknown-unknown
cp target/wasm32-unknown-unknown/release/joystick_xtra.wasm ../joystick.wasm
rm -rf target
```

On other machines, `cargo build --release --target wasm32-unknown-unknown` in
the Xtra's folder is enough. Then run `sh server/get-dirplayer.sh` here and on
the server.
