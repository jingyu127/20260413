let cols, rows;
let spacing = 70;
let luckyX, luckyY;
let maxDist;

let gameState = "START"; // START, PLAY, WIN, LOSE
let startTime;
let timerLimit = 30;
let confetti = [];

function setup() {
  createCanvas(windowWidth, windowHeight);
  colorMode(HSB, 360, 100, 100);
  rectMode(CENTER);
  ellipseMode(CENTER);
  textAlign(CENTER, CENTER);
  calculateGrid();
}

function draw() {
  if (gameState === "START") {
    drawStartScreen();
  } else if (gameState === "PLAY") {
    drawGame();
  } else if (gameState === "WIN") {
    drawWinScreen();
  } else if (gameState === "LOSE") {
    drawLoseScreen();
  }
}

// --- 介面繪製 ---

function drawStartScreen() {
  background(0, 0, 95);
  fill(0, 0, 20);
  textSize(50);
  text("幸運方格尋寶", width / 2, height / 2 - 60);
  textSize(20);
  text("在 30 秒內找到最紅、最大的圓形", width / 2, height / 2);
  
  drawButton("開始遊戲", width / 2, height / 2 + 80, 160, 50);
}

function drawGame() {
  background(0, 0, 98);
  let elapsed = (millis() - startTime) / 1000;
  let remaining = max(0, timerLimit - elapsed);
  
  if (remaining <= 0) gameState = "LOSE";

  fill(0, 0, 20);
  textSize(24);
  text(`剩餘時間: ${nf(remaining, 1, 1)}s`, width / 2, 40);

  let luckyCenterX = luckyX * spacing + spacing / 2;
  let luckyCenterY = luckyY * spacing + spacing / 2;

  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      let x = i * spacing + spacing / 2;
      let y = j * spacing + spacing / 2;
      noFill();
      stroke(0, 0, 90);
      rect(x, y, spacing, spacing);

      if (mouseX > x - spacing/2 && mouseX < x + spacing/2 &&
          mouseY > y - spacing/2 && mouseY < y + spacing/2) {
        let d = dist(x, y, luckyCenterX, luckyCenterY);
        let hue = map(d, 0, maxDist * 0.5, 0, 260, true);
        let size = map(d, 0, maxDist * 0.5, spacing * 0.9, spacing * 0.2, true);
        fill(hue, 80, 95);
        noStroke();
        ellipse(x, y, size, size);
      }
    }
  }
}

function drawWinScreen() {
  background(120, 40, 95);
  // 播放彩帶動畫
  for (let p of confetti) {
    p.update();
    p.display();
  }
  
  fill(120, 80, 30);
  textSize(60);
  text("找到啦！太厲害了", width / 2, height / 2 - 40);
  
  drawButton("再試一次", width / 2, height / 2 + 60, 160, 50);
}

function drawLoseScreen() {
  background(0, 10, 95);
  
  // 顯示正確位置（用紅色閃爍框提示）
  let x = luckyX * spacing + spacing / 2;
  let y = luckyY * spacing + spacing / 2;
  noFill();
  stroke(0, 80, 90, sin(frameCount * 0.1) * 0.5 + 0.5); // 閃爍效果
  strokeWeight(5);
  rect(x, y, spacing + 10, spacing + 10);
  
  fill(0, 80, 30);
  noStroke();
  textSize(60);
  text("時間到！", width / 2, height / 2 - 40);
  textSize(20);
  text("上方紅框處就是答案", width / 2, height / 2 + 10);
  
  drawButton("再試一次", width / 2, height / 2 + 100, 160, 50);
}

// --- 通用按鈕組件 ---
function drawButton(txt, x, y, w, h) {
  let isHover = mouseX > x - w/2 && mouseX < x + w/2 && mouseY > y - h/2 && mouseY < y + h/2;
  fill(isHover ? 200 : 255);
  stroke(0, 0, 20);
  strokeWeight(2);
  rect(x, y, w, h, 10);
  
  noStroke();
  fill(0, 0, 20);
  textSize(20);
  text(txt, x, y);
}

// --- 邏輯控制 ---

function mousePressed() {
  if (gameState === "START") {
    if (checkBtn(width/2, height/2 + 80, 160, 50)) startGame();
  } else if (gameState === "PLAY") {
    let i = floor(mouseX / spacing);
    let j = floor(mouseY / spacing);
    if (i === luckyX && j === luckyY) {
      initConfetti(); // 初始化彩帶
      gameState = "WIN";
    }
  } else if (gameState === "WIN" || gameState === "LOSE") {
    let btnY = (gameState === "WIN") ? height/2 + 60 : height/2 + 100;
    if (checkBtn(width/2, btnY, 160, 50)) startGame();
  }
}

function checkBtn(x, y, w, h) {
  return mouseX > x - w/2 && mouseX < x + w/2 && mouseY > y - h/2 && mouseY < y + h/2;
}

function startGame() {
  calculateGrid();
  startTime = millis();
  gameState = "PLAY";
}

function calculateGrid() {
  cols = floor(width / spacing);
  rows = floor(height / spacing);
  luckyX = floor(random(cols));
  luckyY = floor(random(rows));
  maxDist = sqrt(sq(width) + sq(height));
}

// --- 彩帶特效類 ---
function initConfetti() {
  confetti = [];
  for (let i = 0; i < 150; i++) {
    confetti.push(new Particle());
  }
}

class Particle {
  constructor() {
    this.pos = createVector(width / 2, height / 2);
    this.vel = p5.Vector.random2D().mult(random(2, 8));
    this.w = random(5, 15);
    this.color = color(random(360), 80, 90);
    this.gravity = 0.15;
  }
  update() {
    this.vel.y += this.gravity;
    this.pos.add(this.vel);
  }
  display() {
    fill(this.color);
    noStroke();
    rect(this.pos.x, this.pos.y, this.w, this.w);
  }
}