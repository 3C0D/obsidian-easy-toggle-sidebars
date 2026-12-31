import type EasytoggleSidebar from './main.ts';
// import { UI_CONSTANTS } from './constants/index.ts';
import { areModifiersExactMatch } from './utils/modifierUtils.ts';

const MODIFIER_KEYS = new Set(['Control', 'Alt', 'Shift', 'Meta', 'AltGraph']);

/*
export function clearKeyGestureTimeout(plugin: EasytoggleSidebar): void {
  if (plugin.keyGesture.resetTimeout !== null) {
    clearTimeout(plugin.keyGesture.resetTimeout);
    plugin.keyGesture.resetTimeout = null;
  }
}
*/

export function resetKeyGesture(plugin: EasytoggleSidebar): void {
  // clearKeyGestureTimeout(plugin);
  plugin.keyGesture.armed = false;
  plugin.keyGesture.isTracking = false;
  plugin.keyGesture.done = false;
}

export function completeKeyGesture(plugin: EasytoggleSidebar): void {
  // clearKeyGestureTimeout(plugin);
  plugin.keyGesture.done = true;
  plugin.keyGesture.isTracking = false;
}

function armKeyGesture(plugin: EasytoggleSidebar): void {
  if (plugin.keyGesture.armed) return;
  // clearKeyGestureTimeout(plugin);
  plugin.keyGesture.armed = true;
  plugin.keyGesture.done = false;
  // plugin.keyGesture.resetTimeout = setTimeout(
  //   () => resetKeyGesture(plugin),
  //   UI_CONSTANTS.GESTURE_TIMEOUT_MS
  // );
}

export function resetGestureState(plugin: EasytoggleSidebar): void {
  resetKeyGesture(plugin);
  plugin.mouse.isButtonDown = false;
}

/**
 * Arms the modifier+swipe gesture once the required modifier combination
 * (settings.trackpadModifiers, e.g. Ctrl, Alt, Shift, Meta, or any combo)
 * is fully held. Only arms the flag; the actual start point is set on the
 * first subsequent pointermove event (see mousemoveHandler), since
 * KeyboardEvent carries no cursor position to seed startX/startY from.
 */
export function keydownHandler(plugin: EasytoggleSidebar, e: KeyboardEvent): void {
  const { keyGesture, settings } = plugin;
  if (!settings.useTrackpadSwipe) return;
  if (!MODIFIER_KEYS.has(e.key) || e.repeat) return;
  if (plugin.mouse.isButtonDown) return;

  if (areModifiersExactMatch(e, settings)) {
    if (!keyGesture.armed) {
      armKeyGesture(plugin);
    }
  } else if (keyGesture.armed) {
    // An extra modifier was added on top of an already-matching combination:
    // the key state no longer matches exactly, so disarm to avoid the next
    // mouse move wrongly triggering a gesture.
    resetKeyGesture(plugin);
  }
}

/**
 * Disarms the gesture as soon as any required modifier is released.
 * A successful toggle already sets `done` in mousemoveHandler, so this
 * mainly cleans up a gesture that never crossed the threshold.
 */
export function keyupHandler(plugin: EasytoggleSidebar, e: KeyboardEvent): void {
  const { settings } = plugin;
  if (!MODIFIER_KEYS.has(e.key)) return;
  if (areModifiersExactMatch(e, settings)) return;
  resetKeyGesture(plugin);
}

/**
 * Tracks pointer button state so the swipe gesture can refuse to arm
 * during a click-and-drag. Registered in capture phase to fire early.
 */
export function pointerDownHandler(plugin: EasytoggleSidebar, _e: PointerEvent): void {
  plugin.mouse.isButtonDown = true;
  // If the gesture was already armed (modifiers held before the click),
  // disarm it immediately so it can't trigger mid-drag.
  resetKeyGesture(plugin);
}

export function pointerUpHandler(plugin: EasytoggleSidebar, _e: PointerEvent): void {
  plugin.mouse.isButtonDown = false;
}

/**
 * Blocks pointer events (pointermove, pointerdown) in the capture phase
 * while the gesture is armed, so that views like Canvas don't interpret
 * Ctrl+drag as a marquee selection. Registered in capture phase so it
 * runs before any bubbling listener.
 */
export function pointerBlockHandler(plugin: EasytoggleSidebar, e: PointerEvent): void {
  if (!plugin.keyGesture.armed) return;
  // Safety net: never block during a click-and-drag.
  if (plugin.mouse.isButtonDown) return;
  e.preventDefault();
  e.stopPropagation();
}
