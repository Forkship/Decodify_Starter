/** Stable nearby interactions: generous exit radius avoids flicker at a boundary. */
export class ProximityDialogue {
  target?: string;
  private last = new Map<string, number>();
  private spokenThisVisit?: string;
  update(
    points: readonly { id: string; distance: number }[],
    enter = 82,
    exit = 118,
  ): string | undefined {
    if (this.target && points.some((p) => p.id === this.target && p.distance <= exit))
      return this.target;
    const previous = this.target;
    this.target = points
      .filter((p) => p.distance <= enter)
      .sort((a, b) => a.distance - b.distance)[0]?.id;
    if (this.target !== previous) this.spokenThisVisit = undefined;
    return this.target;
  }
  canSpeak(id: string, time: number): boolean {
    if (this.spokenThisVisit === id) return false;
    if (time - (this.last.get(id) ?? -Infinity) < 9000) return false;
    this.spokenThisVisit = id;
    this.last.set(id, time);
    return true;
  }
}
