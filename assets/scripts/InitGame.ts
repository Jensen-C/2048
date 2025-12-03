import {
  _decorator,
  Color,
  Component,
  Graphics,
  Label,
  Node,
  UITransform,
  EventTarget,
} from "cc";
import { numberColorMap } from "../constants";
const { ccclass } = _decorator;
const eventTarget = new EventTarget();

@ccclass("InitGame")
export class InitGame extends Component {
  protected globalEventTarget: EventTarget = eventTarget;
  protected currentScore: number = 0;
  protected currentState: number[] = new Array(16).fill(0);
  protected gameBoard: Node | null = null;
  protected initCount: number = 3;

  onLoad() {
    // 获取历史状态
    if (!this.gameBoard) {
      const gameBoard = this.node
        .getChildByPath("Layout")
        ?.getChildByName("Content")
        ?.getChildByName("gameBoard");
      this.gameBoard = gameBoard;
    }

    this._initGameBoardState();

    this.globalEventTarget.on("restartGame", this._resetGameBoard, this);
    this.globalEventTarget.on(
      "updateGameBoard",
      this._initGameBoardState,
      this
    );
  }

  private _initGameBoardState() {
    // 从本地存储中获取历史状态和分数
    this.currentScore = Number(localStorage.getItem("currentScore")) || 0;
    this.currentState = JSON.parse(
      localStorage.getItem("currentState") || "[]"
    );
    // 如果历史状态为空，初始化一个新的状态
    if (!this.currentState.length) {
      this.currentState = new Array(16).fill(0);
    }
    if (!this.gameBoard) return;

    // 遍历历史状态，为每个非零数字创建一个子节点
    this.currentState.forEach((num, index) => {
      this.gameBoard.children[index].removeAllChildren();
      if (num > 0) {
        this._createChildNode(this.gameBoard.children[index], {
          string: num.toString(),
        });
      } else {
        this.gameBoard.children[index].removeAllChildren();
      }
    });
  }

  private _resetGameBoard() {
    if (!this.gameBoard) return;
    // 重置当前状态
    const newState = this._createMoreCube(
      new Array(16).fill(0),
      this.initCount
    );

    // 重置当前分数
    this.currentScore = 0;
    localStorage.setItem("currentScore", "0");
    // 重置当前状态
    localStorage.setItem("currentState", JSON.stringify(newState));
    this.globalEventTarget.emit("updateGameBoard");
    this.globalEventTarget.emit("scoreChanged", 0);
  }

  public _createMoreCube(preState?: number[], number?: number) {
    const newState = preState || this.currentState;
    const newNumber = number || 1;
    const randomNumbers: number[] = [];
    const cubeLength = 16;

    if (newState.filter(Boolean).length + newNumber > cubeLength) {
      return newState;
    }

    while (randomNumbers.length < newNumber) {
      const randomNum = Math.floor(Math.random() * cubeLength);

      if (!randomNumbers.includes(randomNum) && newState[randomNum] === 0) {
        randomNumbers.push(randomNum);
        const num = Math.random() > 0.75 ? 4 : 2;
        newState[randomNum] = num;
      }
    }

    return newState;
  }

  private _createChildNode(parentNode: Node, options?: { string?: string }) {
    const string = options?.string || (Math.random() > 0.75 ? "4" : "2");
    const fillColor = numberColorMap[Math.log2(Number(string)) - 1];
    this._createCube(parentNode, { fillColor });
    this._createLabel(parentNode, { string });

    return Number(string);
  }

  private _createCube(
    parentNode: Node,
    options?: {
      width?: number;
      height?: number;
      radius?: number;
      lineWidth?: number;
      fillColor?: Color;
    }
  ) {
    const {
      width = 130,
      height = 130,
      radius = 10,
      lineWidth = 2,
      fillColor = new Color(255, 0, 0, 255 / 2),
    } = options || {};
    const graphicsNode = new Node("graphics");
    graphicsNode.addComponent(Graphics);
    const graphicsNodeUiTransform = graphicsNode.getComponent(UITransform);
    graphicsNodeUiTransform.setContentSize(width, height);
    const graphics = graphicsNode.getComponent(Graphics);

    graphics.clear();
    graphics.lineWidth = lineWidth;

    // 右上角
    graphics.arc(
      width / 2 - radius,
      height / 2 - radius,
      radius,
      0.5 * Math.PI,
      0,
      false
    );
    // 右边框
    graphics.lineTo(width / 2, radius - height / 2);
    // 右下角
    graphics.arc(
      width / 2 - radius,
      radius - height / 2,
      radius,
      0,
      1.5 * Math.PI,
      false
    );
    // 下边框
    graphics.lineTo(radius - width / 2, -height / 2);
    // 左下角
    graphics.arc(
      radius - width / 2,
      radius - height / 2,
      radius,
      1.5 * Math.PI,
      1 * Math.PI,
      false
    );
    // 左边框
    graphics.lineTo(-width / 2, height / 2 - radius);
    // 左上角
    graphics.arc(
      radius - width / 2,
      height / 2 - radius,
      radius,
      1 * Math.PI,
      0.5 * Math.PI,
      false
    );
    // 上边框
    graphics.lineTo(width / 2 - radius, height / 2);
    // graphics.close();
    graphics.stroke();
    graphics.fillColor.set(fillColor);
    graphics.lineTo(width / 2, radius - height / 2);
    graphics.lineTo(radius - width / 2, -height / 2);
    graphics.lineTo(-width / 2, height / 2 - radius);
    graphics.lineTo(width / 2 - radius, height / 2);
    graphics.fill();
    parentNode.addChild(graphicsNode);
  }

  private _createLabel(
    parentNode: Node,
    options?: { string?: string; fontSize?: number; color?: Color }
  ) {
    const {
      string = "2",
      fontSize = 42,
      color = new Color(255, 255, 255, 255),
    } = options || {};
    const labelNode = new Node("label");
    labelNode.addComponent(Label);
    const label = labelNode.getComponent(Label);
    label.string = string;
    label.fontSize = fontSize;
    label.color.set(color);
    label.horizontalAlign = Label.HorizontalAlign.CENTER;
    label.verticalAlign = Label.VerticalAlign.CENTER;
    parentNode.addChild(labelNode);
  }
}
