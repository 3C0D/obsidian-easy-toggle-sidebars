export class KeyGestureState {
  armed = false;
  isTracking = false;
  startX = 0;
  startY = 0;
  /** Set to true after a successful toggle to ignore further pointer moves
   *  until the modifiers are released and re-armed. */
  done = false;
  /** Fixed cancellation deadline, armed when the modifier gesture starts. */
  resetTimeout: ReturnType<typeof setTimeout> | null = null;
}
