/** Owns DOM key events across modal changes; never consumes continuous movement. */
export class InteractionInput {
  private readonly handled = new WeakSet<KeyboardEvent>();
  accept(event: KeyboardEvent): boolean {
    if (event.repeat || this.handled.has(event)) return false;
    this.handled.add(event);
    return true;
  }
}
