import {
  _decorator,
  EventKeyboard,
  EventTouch,
  Input,
  input,
  KeyCode,
  Node,
  Vec2,
} from "cc";
import { DirectionType } from "../constants";
import { InitGame } from "./InitGame";
const { ccclass } = _decorator;

@ccclass("PlayGame")
export class PlayGame extends InitGame {
  protected touchStart: Vec2 | null = null;
  protected touchEnd: Vec2 | null = null;
  protected preState: number[] = [];

  start() {
    // 监听触摸移动事件
    this.node.on(Node.EventType.TOUCH_START, this._onTouchStart, this);
    this.node.on(Node.EventType.TOUCH_END, this._onTouchEnd, this);
    this.node.on(Node.EventType.TOUCH_CANCEL, this._onTouchCancel, this);
    input.on(Input.EventType.KEY_DOWN, this._handleKeyDown, this);
  }

  private _onTouchStart(event: EventTouch) {
    const position = event.touch.getLocation();
    this.touchStart = position;
  }

  private _onTouchCancel(event: EventTouch) {
    const position = event.touch.getLocation();
    this.touchEnd = position;
    this._handleMove();
  }

  private _onTouchEnd(event: EventTouch) {
    const position = event.touch.getLocation();
    this.touchEnd = position;
    this._handleMove();
  }

  private _getDirectionByLocation() {
    if (!this.touchStart || !this.touchEnd) {
      return null;
    }

    const touchStart = this.touchStart;
    const touchEnd = this.touchEnd;
    this.touchStart = null;
    this.touchEnd = null;

    const delta = new Vec2(
      touchEnd.x - touchStart.x,
      touchEnd.y - touchStart.y
    );

    if (delta.x === 0 && delta.y === 0) {
      return null;
    }

    if (Math.abs(delta.x) > Math.abs(delta.y)) {
      return delta.x > 0 ? DirectionType.Right : DirectionType.Left;
    } else {
      return delta.y > 0 ? DirectionType.Up : DirectionType.Down;
    }
  }

  private _getOrderByDirection(horizontal?: boolean, asc?: boolean) {
    const defaultOrder = new Array(16).fill(0).map((_, index) => index);
    let order: number[] = defaultOrder;

    if (horizontal) {
      order = order.map((item) => (item % 4) * 4 + Math.floor(item / 4));
    }
    if (asc) {
      order = order.map((item) => 15 - item);
    }

    return order;
  }

  private _getMoveTo(index: number, moveOrder: number[]) {
    let moveTo = index;

    while (
      moveTo - 4 >= 0 &&
      (this.currentState[moveOrder[moveTo - 4]] === 0 ||
        this.currentState[moveOrder[index]] ===
          this.currentState[moveOrder[moveTo - 4]])
    ) {
      moveTo -= 4;
    }

    return moveTo;
  }

  private _handleMove(byKeyDown?: DirectionType) {
    const direction = byKeyDown || this._getDirectionByLocation();

    if (!direction) {
      return;
    }

    const moveOrder = this._getOrderByDirection(
      direction === DirectionType.Left || direction === DirectionType.Right,
      direction === DirectionType.Down || direction === DirectionType.Right
    );

    let isMoved = false;

    moveOrder.forEach((order, index) => {
      if (this.currentState[order] === 0) {
        return;
      }

      const moveTo = this._getMoveTo(index, moveOrder);
      if (moveTo === index) {
        return;
      }

      if (this.currentState[moveOrder[moveTo]] === this.currentState[order]) {
        this.currentScore += this.currentState[order] * 2;
      }
      isMoved = true;

      this.currentState[moveOrder[moveTo]] += this.currentState[order];
      this.currentState[order] = 0;
    });

    if (!isMoved) {
      return;
    }

    const newState = this._createMoreCube(this.currentState);

    localStorage.setItem("currentState", JSON.stringify(newState));
    localStorage.setItem("currentScore", this.currentScore.toString());
    this.globalEventTarget.emit("updateGameBoard");
    this.globalEventTarget.emit("scoreChanged", this.currentScore);
  }

  private _handleKeyDown(event: EventKeyboard) {
    switch (event.keyCode) {
      case KeyCode.ARROW_LEFT:
      case KeyCode.KEY_D:
        this._handleMove(DirectionType.Left);
        break;
      case KeyCode.ARROW_RIGHT:
      case KeyCode.KEY_A:
        this._handleMove(DirectionType.Right);
        break;
      case KeyCode.ARROW_UP:
      case KeyCode.KEY_W:
        this._handleMove(DirectionType.Up);
        break;
      case KeyCode.ARROW_DOWN:
      case KeyCode.KEY_S:
        this._handleMove(DirectionType.Down);
        break;
    }
  }
}
