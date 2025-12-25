// =========================
// 홍피하기 (완성본)
// - 플레이어 이미지: player.png
// - 홍 이미지 2종: hong1.png, hong2.png
// - 충돌 시 GAME OVER
// - R 키로 재시작
// =========================

const canvas = document.getElementById("game");
if (!canvas) {
  alert("hong.html에 <canvas id='game'>이 있는지 확인해줘!");
  throw new Error("Canvas not found");
}
const ctx = canvas.getContext("2d");

// ---- 게임 상태 ----
let gameOver = false;

// ---- 이미지 로드 ----
const playerImg = new Image();
playerImg.src = "player.png";

const hongImg1 = new Image();
hongImg1.src = "hong1.png";

const hongImg2 = new Image();
hongImg2.src = "hong2.png";

// 이미지가 없어도 네모로 대체해서 게임이 멈추지 않게 함(디버깅용)
playerImg.onerror = () => console.warn("player.png 로드 실패: 파일명/폴더 확인");
hongImg1.onerror = () => console.warn("hong1.png 로드 실패: 파일명/폴더 확인");
hongImg2.onerror = () => console.warn("hong2.png 로드 실패: 파일명/폴더 확인");

// ---- 플레이어 ----
const player = {
  width: 90,
  height: 90,
  x: Math.floor(canvas.width / 2) - 45,
  y: canvas.height - 110,
  speed: 8
};

// ---- 키 입력 ----
let leftPressed = false;
let rightPressed = false;

document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") leftPressed = true;
  if (e.key === "ArrowRight") rightPressed = true;

  if ((e.key === "r" || e.key === "R") && gameOver) {
    resetGame();
  }
});

document.addEventListener("keyup", (e) => {
  if (e.key === "ArrowLeft") leftPressed = false;
  if (e.key === "ArrowRight") rightPressed = false;
});

// ---- 홍(떨어지는 것) ----
let hongs = [];
let spawnInterval = 800; // 생성 간격(ms)
let lastSpawnTime = 0;
let startTime = Date.now();

// 홍 생성
function spawnHong() {
  const size = 65 + Math.random() * 35; // 65~100
  const x = Math.random() * (canvas.width - size);

  // 0 또는 1 랜덤 (홍 이미지 두 개)
  const type = Math.random() < 0.5 ? 0 : 1;

  // 타입별로 약간 차이를 주고 싶으면 여기서 조절 가능
  const speedBase = type === 0 ? 3.2 : 4.0; // 예: 2번이 약간 더 빠름
  const speed = speedBase + Math.random() * 2.5;

  hongs.push({
    x,
    y: -size,
    size,
    speed,
    type
  });
}

// ---- 충돌 판정(사각형) ----
function isCollidingRect(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

// 플레이어 업데이트
function updatePlayer() {
  if (leftPressed) player.x -= player.speed;
  if (rightPressed) player.x += player.speed;

  if (player.x < 0) player.x = 0;
  if (player.x + player.width > canvas.width) {
    player.x = canvas.width - player.width;
  }
}

// 홍 업데이트 + 충돌 체크
function updateHongs() {
  for (const h of hongs) {
    h.y += h.speed;

    // 히트박스(조금 줄여서 자연스럽게)
    const shrink = 14;

    const hit = isCollidingRect(
      player.x + shrink,
      player.y + shrink,
      player.width - shrink * 2,
      player.height - shrink * 2,
      h.x + shrink,
      h.y + shrink,
      h.size - shrink * 2,
      h.size - shrink * 2
    );

    if (hit) gameOver = true;
  }

  // 화면 아래로 나간 홍 삭제
  hongs = hongs.filter((h) => h.y < canvas.height + h.size);
}

// ---- 그리기 ----
function drawPlayer() {
  // 이미지 로드 됐으면 이미지, 아니면 네모
  if (playerImg.complete && playerImg.naturalWidth > 0) {
    ctx.drawImage(playerImg, player.x, player.y, player.width, player.height);
  } else {
    ctx.fillStyle = "black";
    ctx.fillRect(player.x, player.y, player.width, player.height);
  }
}

function drawHongs() {
  for (const h of hongs) {
    const img = h.type === 0 ? hongImg1 : hongImg2;

    if (img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, h.x, h.y, h.size, h.size);
    } else {
      ctx.fillStyle = "red";
      ctx.fillRect(h.x, h.y, h.size, h.size);
    }
  }
}

function drawHUD() {
  const survivedSeconds = Math.floor((Date.now() - startTime) / 1000);

  // 난이도: 10초마다 생성 간격 줄이기(최소 220ms)
  if (!gameOver && survivedSeconds > 0 && survivedSeconds % 10 === 0) {
    spawnInterval = Math.max(220, 800 - survivedSeconds * 12);
  }

  ctx.fillStyle = "black";
  ctx.font = "20px Arial";
  ctx.fillText(`생존: ${survivedSeconds}초`, 10, 28);

  if (!gameOver) {
    ctx.font = "14px Arial";
    ctx.fillText(`(← → 이동)`, 10, 50);
  }
}

function drawGameOver() {
  ctx.fillStyle = "rgba(0,0,0,0.6)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "white";
  ctx.textAlign = "center";

  ctx.font = "40px Arial";
  ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2 - 20);

  ctx.font = "18px Arial";
  ctx.fillText("R 키를 누르면 재시작", canvas.width / 2, canvas.height / 2 + 20);

  ctx.textAlign = "start";
}

// ---- 리셋 ----
function resetGame() {
  gameOver = false;

  player.x = Math.floor(canvas.width / 2) - player.width / 2;
  player.y = canvas.height - 110;

  hongs = [];
  spawnInterval = 800;
  lastSpawnTime = 0;
  startTime = Date.now();
}

// ---- 루프 ----
function gameLoop(timestamp) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (!gameOver) {
    if (!lastSpawnTime) lastSpawnTime = timestamp;

    if (timestamp - lastSpawnTime > spawnInterval) {
      spawnHong();
      lastSpawnTime = timestamp;
    }

    updatePlayer();
    updateHongs();
  }

  drawPlayer();
  drawHongs();
  drawHUD();

  if (gameOver) drawGameOver();

  requestAnimationFrame(gameLoop);
}

// 시작
requestAnimationFrame(gameLoop);