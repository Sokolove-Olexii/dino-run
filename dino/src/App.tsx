import { useEffect, useRef, useState, useCallback } from "react";
import basePlayer from "./assets/player/llama.gif";

import baseBlock from "./assets/block/smallTree.png";
import baseBlock2 from "./assets/block/bigTree.png";
import bgGreenBush from "./assets/block/bgGreenBush.png";
import bgDgreenBush from "./assets/block/bgDgreenBush.png";
import greenMushroom from "./assets/block/greenMushroom.png";
import jars from "./assets/block/jars.png";

import baseRoad from "./assets/objects/summerGround.png";

import MobileUI from "./components/MobileUI/MobileUI";
import "./App.scss";

const obstacles = [
  { id: 1, img: baseBlock, width: "20px", height: "35px" },
  { id: 2, img: baseBlock2, width: "30px", height: "50px" },
  { id: 3, img: bgGreenBush, width: "20px", height: "20px" },
  { id: 4, img: bgDgreenBush, width: "20px", height: "20px" },
  { id: 5, img: greenMushroom, width: "25px", height: "25px" },
  { id: 6, img: jars, width: "22px", height: "22px" },
];

function App() {
  const playerRef = useRef<HTMLDivElement>(null);
  const blockRef = useRef<HTMLDivElement>(null);
  const roadRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<number>(0);
  const gameStartedRef = useRef<boolean>(false);
  const runAnimIntervalRef = useRef<number | null>(null);
  const requestRef = useRef<number | null>(null);
  const speedRef = useRef<number>(1);
  const lastObstacleIdRef = useRef<number | null>(null);

  const [displayScore, setDisplayScore] = useState<number>(0);

  const randomizeObstacle = useCallback(() => {
    const block = blockRef.current;
    if (!block) return;

    const availableObstacles = obstacles.filter(
      (obs) => obs.id !== lastObstacleIdRef.current
    );

    const randomObstacle =
      availableObstacles[Math.floor(Math.random() * availableObstacles.length)];

    lastObstacleIdRef.current = randomObstacle.id;

    block.style.backgroundImage = `url(${randomObstacle.img})`;
    block.style.width = randomObstacle.width;
    block.style.height = randomObstacle.height;
  }, []);

  const userInput = useCallback(() => {
    const player = playerRef.current;
    const block = blockRef.current;
    const road = roadRef.current;

    if (!player || !block || !road) return;

    if (!gameStartedRef.current) {
      counterRef.current = 0;
      setDisplayScore(0);
      gameStartedRef.current = true;
      lastObstacleIdRef.current = null;

      player.style.animationPlayState = "running";
      road.style.animationPlayState = "running";
      block.style.animationPlayState = "running";

      block.classList.remove("animate-block");
      road.classList.remove("animate-road");

      void block.offsetWidth;

      randomizeObstacle();

      block.classList.add("animate-block");
      road.classList.add("animate-road");

      let isRun1 = true;
      runAnimIntervalRef.current = window.setInterval(() => {
        if (gameStartedRef.current) {
          if (isRun1) {
            player.classList.add("running1");
            player.classList.remove("running2");
          } else {
            player.classList.add("running2");
            player.classList.remove("running1");
          }
          isRun1 = !isRun1;
        }
      }, 200);

      requestRef.current = requestAnimationFrame(gameLoop);
      jump();
    } else {
      jump();
    }
  }, [randomizeObstacle]);

  const gameLoop = () => {
    const player = playerRef.current;
    const block = blockRef.current;
    const road = roadRef.current;

    if (!player || !block || !road) return;

    if (!gameStartedRef.current) return;

    const playerRect = player.getBoundingClientRect();
    const blockRect = block.getBoundingClientRect();

    const hitBoxMargin = 10;
    const hitBoxTop = 15;

    if (
      playerRect.right - hitBoxMargin >= blockRect.left + hitBoxMargin &&
      playerRect.left + hitBoxMargin <= blockRect.right - hitBoxMargin &&
      playerRect.bottom >= blockRect.top + 5 &&
      playerRect.top + hitBoxTop <= blockRect.bottom
    ) {
      gameOver();
    } else {
      counterRef.current++;
      const newScore = Math.floor(counterRef.current / 5);
      setDisplayScore((prev) => (prev !== newScore ? newScore : prev));
      requestRef.current = requestAnimationFrame(gameLoop);
    }
  };

  useEffect(() => {
    const block = blockRef.current;
    if (!block) return;

    const handleIteration = () => {
      randomizeObstacle();
    };

    block.addEventListener("animationiteration", handleIteration);

    return () => {
      block.removeEventListener("animationiteration", handleIteration);
    };
  }, [randomizeObstacle]);

  // --- Функция прыжка ---
  const jump = () => {
    const player = playerRef.current;
    if (!player) return;

    if (player.classList.contains("animate")) return;

    player.classList.add("animate");

    const removeAnimation = () => {
      player.classList.remove("animate");
    };

    player.addEventListener("animationend", removeAnimation, { once: true });
  };

  // --- Конец игры ---
  const gameOver = () => {
    gameStartedRef.current = false;
    const player = playerRef.current;
    const road = roadRef.current;
    const block = blockRef.current;

    if (runAnimIntervalRef.current) clearInterval(runAnimIntervalRef.current);
    if (requestRef.current) cancelAnimationFrame(requestRef.current);

    if (player) {
      player.classList.remove("running1", "running2");
      player.style.animationPlayState = "paused";
    }

    if (road) {
      road.style.animationPlayState = "paused";
    }

    if (block) {
      block.style.animationPlayState = "paused";
    }
  };

  // --- Обработчики событий ---
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code === "Space") {
        event.preventDefault();
        userInput();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    // document.addEventListener("mousedown", userInput); // Можно добавить если нужно кликать по всему документу

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      if (runAnimIntervalRef.current) clearInterval(runAnimIntervalRef.current);
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [userInput]);

  return (
    <section className="game" ref={gameRef} onMouseDown={userInput}>
      <div>
        <p id="score" className="score">
          <span className="score_num">
            {displayScore.toString().padStart(5, "0")}
          </span>
        </p>
        <div
          ref={playerRef}
          id="player"
          className="player"
          style={{ backgroundImage: `url(${basePlayer})` }}
        ></div>
        <div
          ref={roadRef}
          id="road"
          className="road"
          style={{ backgroundImage: `url(${baseRoad})` }}
        ></div>
        <div ref={blockRef} id="block" className="block"></div>
      </div>
      <MobileUI />
    </section>
  );
}

export default App;
