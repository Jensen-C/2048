import { _decorator, Label } from "cc";
import { InitGame } from "./InitGame";
const { ccclass } = _decorator;

@ccclass("CurrentScore")
export class CurrentScore extends InitGame {
  protected label: Label | null = null;

  start() {
    this._resetLabel();
    this.globalEventTarget.on("scoreChanged", this._resetLabel, this);
  }

  private _resetLabel(currentScore?: number): void {
    if (currentScore !== undefined) {
      this.currentScore = currentScore;
      localStorage.setItem("currentScore", this.currentScore.toString());
    }

    const label = this.node.getComponent(Label);
    if (label) {
      label.string = this.currentScore.toString();
    }
  }
}
