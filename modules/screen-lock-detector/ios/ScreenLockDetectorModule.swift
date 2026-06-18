import ExpoModulesCore

// iOS no necesita este módulo — useFocusTimer usa el timing de inactive→background.
// Este stub existe para que el módulo compile en iOS sin errores.
public class ScreenLockDetectorModule: Module {
  public func definition() -> ModuleDefinition {
    Name("ScreenLockDetector")
    Function("startListening") {}
    Function("stopListening") {}
    Function("isScreenGoingOff") { return false }
  }
}
