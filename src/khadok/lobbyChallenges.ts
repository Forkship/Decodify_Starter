/** Authored, untimed puzzles; wrong answers never consume an item or erase correct work. */
export class LobbyChallenges {
  formStep = 0;
  inspection = 0;
  prepared = 0;

  answerForm(answer: number): boolean {
    if (this.formStep >= 2 || answer !== [4, 1][this.formStep]) return false;
    this.formStep++;
    return true;
  }

  prepare(index: number, answer: number): boolean {
    if (answer !== [0, 1, 2][index]) return false;
    this.prepared |= 1 << index;
    return true;
  }

  inspect(symbol: number): boolean {
    if (this.inspection >= 3 || symbol !== [0, 1, 2][this.inspection]) return false;
    this.inspection++;
    return true;
  }
}
