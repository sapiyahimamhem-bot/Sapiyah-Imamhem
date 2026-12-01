document.addEventListener("DOMContentLoaded", function () {

const game =
    document.getElementById("game");

const player =
    document.getElementById("player");

const obstacles =
    document.getElementById("buildings");

const startScreen =
    document.getElementById("startScreen");

const pauseScreen =
    document.getElementById("pauseScreen");

const gameOverScreen =
    document.getElementById("gameOverScreen");

const startButton =
    document.getElementById("startButton");

const resumeButton =
    document.getElementById("resumeButton");

const restartButton =
    document.getElementById("restartButton");

const scoreNumber =
    document.getElementById("scoreNumber");

const highScoreNumber =
    document.getElementById("highScoreNumber");

const startHighScore =
    document.getElementById("startHighScore");

const finalScore =
    document.getElementById("finalScore");

const finalHighScore =
    document.getElementById("finalHighScore");

const newRecord =
    document.getElementById("newRecord");


/* =========================
   ตัวแปรเกม
========================= */

let playerY = 45;

let velocity = 0;

let gravity = 0.25;

let jumpPower = -3.2;

let score = 0;

let highScore =
    Number(
        localStorage.getItem(
            "butterflyHighScore"
        )
    ) || 0;

let gameRunning = false;

let isPaused = false;

let obstacleSpeed = 3.5;

let obstacleList = [];

let gameTimer = null;

let flapCooldown = false;


/* แสดงคะแนนสูงสุดตอนเปิดเกม */

highScoreNumber.textContent =
    highScore;

startHighScore.textContent =
    highScore;


/* =========================
   ระบบเสียง
========================= */

let audioContext = null;


function createAudio() {

    if (!audioContext) {

        audioContext =
            new (
                window.AudioContext ||
                window.webkitAudioContext
            )();

    }

    if (
        audioContext.state ===
        "suspended"
    ) {

        audioContext.resume();

    }

}


/* =========================
   เสียงบิน
========================= */

function playFlySound() {

    createAudio();

    const oscillator =
        audioContext.createOscillator();

    const gain =
        audioContext.createGain();

    oscillator.type =
        "sine";

    oscillator.frequency.setValueAtTime(
        500,
        audioContext.currentTime
    );

    oscillator.frequency.exponentialRampToValueAtTime(
        850,
        audioContext.currentTime + 0.1
    );

    gain.gain.setValueAtTime(
        0.15,
        audioContext.currentTime
    );

    gain.gain.exponentialRampToValueAtTime(
        0.001,
        audioContext.currentTime + 0.15
    );

    oscillator.connect(gain);

    gain.connect(
        audioContext.destination
    );

    oscillator.start();

    oscillator.stop(
        audioContext.currentTime + 0.15
    );
}


/* =========================
   เสียง Game Over
========================= */

function playGameOverSound() {

    createAudio();

    const oscillator =
        audioContext.createOscillator();

    const gain =
        audioContext.createGain();

    oscillator.type =
        "sawtooth";

    oscillator.frequency.setValueAtTime(
        350,
        audioContext.currentTime
    );

    oscillator.frequency.exponentialRampToValueAtTime(
        80,
        audioContext.currentTime + 0.6
    );

    gain.gain.setValueAtTime(
        0.2,
        audioContext.currentTime
    );

    gain.gain.exponentialRampToValueAtTime(
        0.001,
        audioContext.currentTime + 0.6
    );

    oscillator.connect(gain);

    gain.connect(
        audioContext.destination
    );

    oscillator.start();

    oscillator.stop(
        audioContext.currentTime + 0.6
    );
}


/* =========================
   ปุ่มหยุด
========================= */

const pauseButton =
    document.createElement("button");

pauseButton.textContent =
    "⏸ หยุด";

pauseButton.style.position =
    "absolute";

pauseButton.style.top =
    "20px";

pauseButton.style.right =
    "20px";

pauseButton.style.zIndex =
    "60";

pauseButton.style.margin =
    "0";

pauseButton.style.padding =
    "8px 18px";

pauseButton.style.fontSize =
    "14px";

pauseButton.style.display =
    "none";

game.appendChild(
    pauseButton
);


/* =========================
   KEYBOARD
========================= */

document.addEventListener(
    "keydown",
    function (event) {

        /* ENTER */

        if (
            event.code === "Enter"
        ) {

            event.preventDefault();

            if (!gameRunning) {

                startGame();

            }

            return;
        }


        /* SPACE */

        if (
            event.code === "Space"
        ) {

            event.preventDefault();

            if (
                gameRunning &&
                isPaused
            ) {

                resumeGame();

                return;
            }

            if (
                gameRunning &&
                !isPaused
            ) {

                flyUp();

            }

            return;
        }


        /* SHIFT */

        if (
            event.code === "ShiftLeft" ||
            event.code === "ShiftRight"
        ) {

            event.preventDefault();

            if (
                gameRunning &&
                !isPaused
            ) {

                pauseGame();

            }
        }

    }
);


/* =========================
   BUTTONS
========================= */

startButton.addEventListener(
    "click",
    startGame
);

resumeButton.addEventListener(
    "click",
    resumeGame
);

restartButton.addEventListener(
    "click",
    startGame
);

pauseButton.addEventListener(
    "click",
    function () {

        if (
            gameRunning &&
            !isPaused
        ) {

            pauseGame();

        }

    }
);


/* =========================
   บินขึ้น
========================= */

function flyUp() {

    velocity =
        jumpPower;

    flapWing();

    playFlySound();
}


/* =========================
   เริ่มเกม
========================= */

function startGame() {

    createAudio();

    if (
        gameTimer !== null
    ) {

        clearInterval(
            gameTimer
        );

    }

    obstacles.innerHTML = "";

    obstacleList = [];

    score = 0;

    playerY = 45;

    velocity = 0;

    obstacleSpeed = 3.5;

    gameRunning = true;

    isPaused = false;

    scoreNumber.textContent =
        "0";

    player.style.top =
        playerY + "%";

    player.style.transform =
        "rotate(0deg)";

    startScreen.style.display =
        "none";

    pauseScreen.style.display =
        "none";

    gameOverScreen.style.display =
        "none";

    pauseButton.style.display =
        "block";


    /* ซ่อนข้อความสถิติใหม่ */

    newRecord.style.display =
        "none";


    /* แสดง High Score */

    highScoreNumber.textContent =
        highScore;


    startHighScore.textContent =
        highScore;


    /* สร้างสิ่งกีดขวาง */

    for (
        let i = 0;
        i < 4;
        i++
    ) {

        createObstacle(
            game.clientWidth +
            i * 430
        );

    }


    gameTimer =
        setInterval(
            gameLoop,
            20
        );
}


/* =========================
   PAUSE
========================= */

function pauseGame() {

    if (
        !gameRunning ||
        isPaused
    ) {

        return;
    }

    isPaused = true;

    pauseScreen.style.display =
        "flex";

    pauseButton.style.display =
        "none";
}


/* =========================
   RESUME
========================= */

function resumeGame() {

    if (
        !gameRunning ||
        !isPaused
    ) {

        return;
    }

    isPaused = false;

    pauseScreen.style.display =
        "none";

    pauseButton.style.display =
        "block";
}


/* =========================
   สร้างสิ่งกีดขวาง
========================= */

function createObstacle(x) {

    const gameHeight =
        game.clientHeight;

    const gapHeight =
        340;

    const minGapTop =
        70;

    const maxGapTop =
        gameHeight -
        gapHeight -
        70;

    let gapTop;

    if (
        maxGapTop >
        minGapTop
    ) {

        gapTop =
            Math.random() *
            (
                maxGapTop -
                minGapTop
            ) +
            minGapTop;

    } else {

        gapTop =
            (
                gameHeight -
                gapHeight
            ) / 2;

    }


    /* เมฆด้านบน */

    const topCloud =
        createCloudObject();

    topCloud.style.left =
        x + "px";

    topCloud.style.top =
        "0px";


    /* ดอกไม้ด้านล่าง */

    const bottomFlower =
        createFlowerObject();

    bottomFlower.style.left =
        x + "px";

    bottomFlower.style.top =
        (
            gapTop +
            gapHeight
        ) + "px";


    obstacles.appendChild(
        topCloud
    );

    obstacles.appendChild(
        bottomFlower
    );


    obstacleList.push({

        x: x,

        top: topCloud,

        bottom: bottomFlower,

        scored: false

    });
}


/* =========================
   เมฆ
========================= */

function createCloudObject() {

    const cloud =
        document.createElement(
            "div"
        );

    cloud.className =
        "cloudObstacle";

    return cloud;
}


/* =========================
   ดอกไม้
========================= */

function createFlowerObject() {

    const flower =
        document.createElement(
            "div"
        );

    flower.className =
        "flowerObstacle";

    flower.innerHTML = `

        <div class="flowerHead">

            <div class="flowerCenter">
            </div>

        </div>

        <div class="flowerStem">
        </div>

        <div class="flowerLeaf">
        </div>

        <div class="flowerLeaf2">
        </div>

    `;

    return flower;
}


/* =========================
   GAME LOOP
========================= */

function gameLoop() {

    if (
        !gameRunning ||
        isPaused
    ) {

        return;
    }


    /* Gravity */

    velocity +=
        gravity;

    playerY +=
        velocity;


    /* ขอบบน */

    if (
        playerY < 0
    ) {

        playerY = 0;

        velocity = 0;
    }


    /* ขอบล่าง */

    if (
        playerY > 87
    ) {

        playerY = 87;

        velocity = 0;
    }


    player.style.top =
        playerY + "%";


    /* หมุนผีเสื้อ */

    let angle =
        velocity * 3;

    if (
        angle > 20
    ) {

        angle = 20;
    }

    if (
        angle < -20
    ) {

        angle = -20;
    }

    player.style.transform =
        "rotate(" +
        angle +
        "deg)";


    /* เคลื่อนสิ่งกีดขวาง */

    for (
        let i = 0;
        i < obstacleList.length;
        i++
    ) {

        const obstacle =
            obstacleList[i];

        obstacle.x -=
            obstacleSpeed;

        obstacle.top.style.left =
            obstacle.x + "px";

        obstacle.bottom.style.left =
            obstacle.x + "px";


        /* =====================
           ได้คะแนน
        ===================== */

        if (
            !obstacle.scored &&
            obstacle.x + 100 <
            game.clientWidth * 0.15
        ) {

            obstacle.scored = true;

            score++;

            scoreNumber.textContent =
                score;


            /* ตรวจ High Score ทันที */

            if (
                score > highScore
            ) {

                highScore =
                    score;

                highScoreNumber.textContent =
                    highScore;

                startHighScore.textContent =
                    highScore;


                /* บันทึกไว้ในเครื่อง */

                localStorage.setItem(
                    "butterflyHighScore",
                    highScore
                );

            }

        }

    }


    /* สร้างชุดใหม่ */

    if (
        obstacleList.length > 0
    ) {

        const last =
            obstacleList[
                obstacleList.length - 1
            ];

        if (
            last.x <
            game.clientWidth - 430
        ) {

            createObstacle(
                game.clientWidth
            );
        }
    }


    /* ลบชุดเก่า */

    if (
        obstacleList.length > 0
    ) {

        const first =
            obstacleList[0];

        if (
            first.x < -150
        ) {

            first.top.remove();

            first.bottom.remove();

            obstacleList.shift();
        }
    }


    checkCollision();
}


/* =========================
   ตรวจชน
========================= */

function checkCollision() {

    const playerRect =
        player.getBoundingClientRect();


    for (
        let i = 0;
        i < obstacleList.length;
        i++
    ) {

        const obstacle =
            obstacleList[i];

        const topRect =
            obstacle.top
            .getBoundingClientRect();

        const bottomRect =
            obstacle.bottom
            .getBoundingClientRect();


        if (
            isColliding(
                playerRect,
                topRect
            ) ||

            isColliding(
                playerRect,
                bottomRect
            )
        ) {

            endGame();

            return;
        }
    }


    /* ชนพื้น */

    if (
        playerRect.bottom >=
        game.clientHeight - 55
    ) {

        endGame();
    }
}


/* =========================
   Collision
========================= */

function isColliding(
    rect1,
    rect2
) {

    return !(
        rect1.right < rect2.left ||
        rect1.left > rect2.right ||
        rect1.bottom < rect2.top ||
        rect1.top > rect2.bottom
    );
}


/* =========================
   กระพือปีก
========================= */

function flapWing() {

    const butterfly =
        document.querySelector(
            ".butterfly"
        );

    if (!butterfly) {
        return;
    }

    if (flapCooldown) {
        return;
    }

    flapCooldown = true;

    butterfly.classList.remove(
        "flap"
    );

    void butterfly.offsetWidth;

    butterfly.classList.add(
        "flap"
    );

    setTimeout(
        function () {

            butterfly.classList.remove(
                "flap"
            );

            flapCooldown = false;

        },
        280
    );
}


/* =========================
   GAME OVER
========================= */

function endGame() {

    if (!gameRunning) {
        return;
    }

    gameRunning = false;

    isPaused = false;


    if (
        gameTimer !== null
    ) {

        clearInterval(
            gameTimer
        );

        gameTimer = null;
    }


    /* เสียง Game Over */

    playGameOverSound();


    /* คะแนน */

    finalScore.textContent =
        score;

    finalHighScore.textContent =
        highScore;


    /* ตรวจว่าเป็นสถิติใหม่หรือไม่ */

    if (
        score === highScore &&
        score > 0
    ) {

        newRecord.style.display =
            "block";

    } else {

        newRecord.style.display =
            "none";
    }


    /* แสดง Game Over */

    gameOverScreen.style.display =
        "flex";

    pauseScreen.style.display =
        "none";

    pauseButton.style.display =
        "none";
}

});