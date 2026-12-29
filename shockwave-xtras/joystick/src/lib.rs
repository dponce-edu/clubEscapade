// SPDX-License-Identifier: GPL-3.0-only
//
// Stand-in for the Joystick Xtra (Joystick.x32) that some Shockwave games load,
// such as Runner HD. DirPlayer has no Joystick Xtra, and a game that can't
// create one stops where it asks for it. This one exists, and answers every
// call with 0: no joystick plugged in, no buttons pressed. Players use the
// keyboard instead.
//
// Built with DirPlayer's Xtra SDK; see shockwave-xtras/README.md.

use xtra_sdk::plugin::{XtraInstance, XtraPlugin, XtraResult};
use xtra_sdk::{Datum, host_env};

pub struct JoystickPlugin;
pub struct JoystickInstance;

impl XtraPlugin for JoystickPlugin {
    type Instance = JoystickInstance;

    fn xtra_name() -> &'static str {
        "Joystick"
    }

    fn create_instance(_args: &[Datum]) -> XtraResult<JoystickInstance> {
        host_env::log("Joystick (stand-in): no joystick");
        Ok(JoystickInstance)
    }

    // Any handler called on the Xtra itself, without an instance.
    fn has_static_handler(_name: &str) -> bool {
        true
    }

    fn call_static_handler(name: &str, _args: &[Datum]) -> XtraResult<Datum> {
        host_env::log(&format!("Joystick (stand-in): {} -> 0", name));
        Ok(Datum::Int(0))
    }
}

impl XtraInstance for JoystickInstance {
    fn call_handler(&mut self, name: &str, _args: &[Datum]) -> XtraResult<Datum> {
        host_env::log(&format!("Joystick (stand-in): {} -> 0", name));
        Ok(Datum::Int(0))
    }

    fn destroy(&mut self) {}
}

xtra_sdk::export_plugin!(JoystickPlugin);
