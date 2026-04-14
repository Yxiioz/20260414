let nodes = [];
let vineOffsetY = 0; // 控制藤蔓生長動畫的偏移量

// 作品資料陣列 (指向本地資料夾的 HTML 檔案)
let works = [
  { week: "第一週", title: "基礎圖形與色彩", url: "./第一周/index.html" },
  { week: "第二週", title: "迴圈與動態互動", url: "./第二周/index.html" }
];

function setup() {
  // 配合 HTML 的 flex 佈局，將畫布設定為視窗寬度的 40%
  let canvas = createCanvas(windowWidth * 0.4, windowHeight);
  canvas.parent('canvas-container');

  // 初始化節點 (從地底往上生長)
  let spacingY = height / (works.length + 1);
  for (let i = 0; i < works.length; i++) {
    // 計算 Y 座標，從下到上排列 (第一周在最下面)
    let y = height - (i + 1) * spacingY;
    // 使用 sin 函數讓 X 座標呈現自然的波浪彎曲分佈
    let x = width / 2 + sin(i * 1.5) * 60;
    
    nodes.push(new WorkNode(x, y, works[i].week, works[i].title, works[i].url));
  }
}

function draw() {
  background(26, 26, 46, 50); // 帶有一點透明度的背景，能製造移動時的殘影效果

  // 1. 繪製生長脈絡（藤蔓）
  drawVine();

  // 2. 繪製並更新每一個種子節點
  for (let i = 0; i < nodes.length; i++) {
    nodes[i].checkHover(mouseX, mouseY);
    nodes[i].display();
  }

  // 動態改變藤蔓的 noise 偏移量，產生微風吹拂、向上生長的感覺
  vineOffsetY += 0.01;
}

// 繪製藤蔓 (結合 Vertex & For)
function drawVine() {
  noFill();
  strokeWeight(4);
  stroke(74, 194, 154); // 螢光綠色藤蔓

  beginShape();
  // 從底部中心開始扎根
  curveVertex(width / 2, height + 50);
  curveVertex(width / 2, height);

  // 畫出曲線貫穿每一個節點
  for (let i = 0; i < nodes.length; i++) {
    // 利用 noise 讓藤蔓在 X 軸有些微抖動的生命力效果
    let nx = nodes[i].x + map(noise(i, vineOffsetY), 0, 1, -15, 15);
    curveVertex(nx, nodes[i].y);
  }

  // 延伸到畫面頂部
  curveVertex(width / 2, -50);
  curveVertex(width / 2, -50);
  endShape();
}

function mousePressed() {
  for (let i = 0; i < nodes.length; i++) {
    if (nodes[i].isHovered) {
      nodes[i].handleClick();
      // 學生延伸建議：在這裡加入音效播放，例如 bubbleSound.play();
    }
  }
}

function windowResized() {
  // RWD：視窗改變時自動重新調整畫布與節點位置
  resizeCanvas(windowWidth * 0.4, windowHeight);
  let spacingY = height / (works.length + 1);
  for (let i = 0; i < nodes.length; i++) {
    nodes[i].y = height - (i + 1) * spacingY;
    nodes[i].x = width / 2 + sin(i * 1.5) * 60;
  }
}

// ===============================
// 節點 Class：每一個週次的作品種子
// ===============================
class WorkNode {
  constructor(x, y, week, title, url) {
    this.x = x;
    this.y = y;
    this.week = week;
    this.title = title;
    this.url = url;
    this.baseRadius = 25;       // 基礎大小
    this.currentRadius = 25;    // 動態大小
    this.isHovered = false;     // 滑鼠懸停狀態
    this.pulse = random(TWO_PI); // 呼吸跳動效果的時間差參數
  }

  // 檢查滑鼠是否懸停在種子上方
  checkHover(mx, my) {
    let d = dist(mx, my, this.x, this.y);
    if (d < this.baseRadius * 1.5) {
      this.isHovered = true;
      // lerp 讓縮放變平滑
      this.currentRadius = lerp(this.currentRadius, this.baseRadius * 1.8, 0.2);
    } else {
      this.isHovered = false;
      this.currentRadius = lerp(this.currentRadius, this.baseRadius, 0.2);
    }
  }

  display() {
    push();
    translate(this.x, this.y);

    // 呼吸效果 (如果被 hover 則加速脈動)
    this.pulse += this.isHovered ? 0.15 : 0.05;
    let dynamicR = this.currentRadius + sin(this.pulse) * 4;

    // 繪製種子外圈發光
    noStroke();
    fill(233, 69, 96, 100); // 半透明粉紅發光
    circle(0, 0, dynamicR * 1.5);

    // 繪製中心實體種子
    fill(this.isHovered ? color(255, 200, 100) : color(233, 69, 96));
    stroke(255);
    strokeWeight(2);

    // 學生延伸建議：使用 vertex(x, y) 畫出花瓣來取代單純的 circle()
    circle(0, 0, dynamicR);

    // 繪製週次與標題文字
    fill(255);
    noStroke();
    textAlign(LEFT, CENTER);
    textSize(18);
    textStyle(BOLD);

    // 根據節點在左側或右側，決定文字顯示方向，避免超出版面
    if (this.x > width / 2) {
      textAlign(RIGHT, CENTER);
      text(this.week, -dynamicR - 15, -10);
      textSize(14);
      textStyle(NORMAL);
      text(this.title, -dynamicR - 15, 15);
    } else {
      textAlign(LEFT, CENTER);
      text(this.week, dynamicR + 15, -10);
      textSize(14);
      textStyle(NORMAL);
      text(this.title, dynamicR + 15, 15);
    }
    pop();
  }

  // 點擊時，更新右側 iframe 的 src 與標題
  handleClick() {
    let iframe = document.getElementById('content-frame');
    let titleNode = document.getElementById('week-title');
    if (iframe && titleNode) {
      iframe.src = this.url;
      titleNode.innerText = "時光記憶圖譜 - " + this.week + "：" + this.title;
    }
  }
}