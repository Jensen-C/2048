import { _decorator, EventTouch, Graphics, UITransform, Vec3, Node } from "cc";
import { InitGame } from "./InitGame";
const { ccclass } = _decorator;

@ccclass("RestartButton")
export class RestartButton extends InitGame {
  private graphics: Graphics | null = null;
  private uiTransform: UITransform | null = null;
  private isPressed: boolean = false;

  onLoad() {
    this.graphics = this.getComponent(Graphics);
    this.uiTransform = this.getComponent(UITransform);
    this._updateGraphics();

    this.node.on(Node.EventType.TOUCH_START, this._onTouchStart, this);
    this.node.on(Node.EventType.TOUCH_END, this._onTouchEnd, this);
    this.node.on(Node.EventType.TOUCH_CANCEL, this._onTouchCancel, this);
  }

  protected onDestroy(): void {
    // 移除事件监听
    this.node.off(Node.EventType.TOUCH_START, this._onTouchStart, this);
    this.node.off(Node.EventType.TOUCH_END, this._onTouchEnd, this);
    this.node.off(Node.EventType.TOUCH_CANCEL, this._onTouchCancel, this);
  }

  private _updateGraphics(): void {
    if (this.graphics && this.uiTransform) {
      this.graphics.clear();
      this.graphics.circle(0, 0, this.uiTransform.width / 2);
      this.graphics.close();
      this.graphics.stroke();
      const { r, g, b } = this.graphics.fillColor;
      if (this.isPressed) {
        this.graphics.fillColor.set(r, g, b, 255 / 2);
      } else {
        this.graphics.fillColor.set(r, g, b, 255);
      }
      this.graphics.fill();
    }
  }

  private _checkClickInsideCircle(e: EventTouch): boolean {
    if (e.touch && this.uiTransform) {
      // 获取点击位置的世界坐标
      const worldPos = e.touch.getLocation();
      const point = new Vec3(worldPos.x, worldPos.y, 0);

      // 将2D世界坐标转换为本地坐标
      const localPoint = this.uiTransform.convertToNodeSpaceAR(point);

      const isInside = localPoint.length() <= this.uiTransform.width / 2;

      return isInside;
    }

    return false;
  }

  private _onTouchStart(e: EventTouch): void {
    if (this._checkClickInsideCircle(e)) {
      this.isPressed = true;
      this._updateGraphics();
    }
  }

  private _onTouchEnd(e: EventTouch): void {
    if (this.isPressed) {
      this.isPressed = false;
      this._updateGraphics();

      // 检查是否在圆形区域内释放，以确定是否触发点击事件
      if (this._checkClickInsideCircle(e)) {
        this._onClickRestartButton(e);
      }
    }
  }

  private _onTouchCancel(e: EventTouch): void {
    if (this.isPressed) {
      this.isPressed = false;
      this._updateGraphics();
    }
  }

  private _onClickRestartButton(e: EventTouch): void {
    const isInside = this._checkClickInsideCircle(e);
    if (isInside) {
      this.globalEventTarget.emit("restartGame", this);
    }
  }
}
