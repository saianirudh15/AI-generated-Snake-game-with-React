import React, { useState, useEffect, useRef } from 'react';

// --- Constants & Types ---
const GRID_SIZE = 20;
const CELL_SIZE = 20; // px
const SPEED = 100; // ms

type Point = { x: number, y: number };

const TRACKS = [
  {
    id: 1,
    title: "SYS_OVERRIDE_01",
    artist: "UNKNOWN_ENTITY",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"
  },
  {
    id: 2,
    title: "MEMORY_LEAK_02",
    artist: "UNKNOWN_ENTITY",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"
  },
  {
    id: 3,
    title: "CORRUPT_SECTOR_03",
    artist: "UNKNOWN_ENTITY",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
  }
];

// --- Helper Functions ---
const randomFoodPosition = (snake: Point[]): Point => {
  let newFood: Point;
  while (true) {
    newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE)
    };
    // eslint-disable-next-line no-loop-func
    if (!snake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
      break;
    }
  }
  return newFood;
};

export default function App() {
  // --- Snake Game State ---
  const [snake, setSnake] = useState<Point[]>([{ x: 10, y: 10 }]);
  const [dir, setDir] = useState<Point>({ x: 0, y: -1 });
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  
  const dirRef = useRef(dir);
  const lastProcessedDirRef = useRef(dir);

  // --- Music Player State ---
  const [currentTrackIdx, setCurrentTrackIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  // --- Game Logic ---
  const resetGame = () => {
    setSnake([{ x: 10, y: 10 }]);
    setDir({ x: 0, y: -1 });
    dirRef.current = { x: 0, y: -1 };
    lastProcessedDirRef.current = { x: 0, y: -1 };
    setFood(randomFoodPosition([{ x: 10, y: 10 }]));
    setGameOver(false);
    setScore(0);
    setGameStarted(true);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default scrolling for arrow keys
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) {
        e.preventDefault();
      }

      if (!gameStarted || gameOver) {
        if (e.key === ' ' || e.key === 'Enter') {
          resetGame();
        }
        return;
      }

      const currentDir = lastProcessedDirRef.current;
      
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (currentDir.y !== 1) dirRef.current = { x: 0, y: -1 };
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (currentDir.y !== -1) dirRef.current = { x: 0, y: 1 };
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (currentDir.x !== 1) dirRef.current = { x: -1, y: 0 };
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (currentDir.x !== -1) dirRef.current = { x: 1, y: 0 };
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameStarted, gameOver]);

  useEffect(() => {
    if (!gameStarted || gameOver) return;

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = prevSnake[0];
        const currentDir = dirRef.current;
        lastProcessedDirRef.current = currentDir;
        
        const newHead = {
          x: head.x + currentDir.x,
          y: head.y + currentDir.y
        };

        // Check wall collision
        if (
          newHead.x < 0 || 
          newHead.x >= GRID_SIZE || 
          newHead.y < 0 || 
          newHead.y >= GRID_SIZE
        ) {
          setGameOver(true);
          return prevSnake;
        }

        // Check self collision
        if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Check food collision
        if (newHead.x === food.x && newHead.y === food.y) {
          setScore(s => s + 10);
          setFood(randomFoodPosition(newSnake));
        } else {
          newSnake.pop(); // Remove tail if no food eaten
        }

        return newSnake;
      });
    };

    const intervalId = setInterval(moveSnake, SPEED);
    return () => clearInterval(intervalId);
  }, [gameStarted, gameOver, food]);

  // --- Music Player Logic ---
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => console.error("Audio play error:", e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIdx]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  
  const nextTrack = () => {
    setCurrentTrackIdx((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };
  
  const prevTrack = () => {
    setCurrentTrackIdx((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const handleTrackEnded = () => {
    nextTrack();
  };

  const currentTrack = TRACKS[currentTrackIdx];

  return (
    <div className="min-h-screen bg-black text-[#0ff] font-vt323 flex flex-col items-center justify-center p-4 overflow-hidden relative crt-flicker uppercase">
      {/* Overlays */}
      <div className="bg-static" />
      <div className="scanline" />

      <div className="z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-3 gap-6 items-start screen-tear">
        
        {/* Left Column: Data & Status */}
        <div className="flex flex-col space-y-6 border-2 border-[#0ff] p-6 bg-black/90 shadow-[4px_4px_0_#f0f]">
          <div className="glitch-wrapper mb-2">
            <h1 className="text-6xl glitch" data-text="SNAKE.EXE">SNAKE.EXE</h1>
            <p className="text-[#f0f] text-2xl mt-4 animate-pulse">STATUS: {gameStarted && !gameOver ? 'EXECUTING' : 'STANDBY'}</p>
          </div>

          <div className="border border-[#f0f] p-4 bg-[#f0f]/10">
            <h2 className="text-[#0ff] text-2xl mb-2">{'>'} DATA_FRAGMENTS</h2>
            <div className="text-7xl text-[#f0f] drop-shadow-[2px_2px_0_#0ff]">
              {score.toString().padStart(4, '0')}
            </div>
          </div>

          <div className="text-xl space-y-2 mt-4 bg-[#0ff]/10 p-4 border border-[#0ff]">
            <p className="text-[#0ff]">{'>'} INPUT_REQUIRED:</p>
            <p className="text-[#f0f]">{'>'} [W,A,S,D] OR [ARROWS]</p>
            <p className="text-[#f0f]">{'>'} [SPACE] TO INITIALIZE</p>
          </div>
        </div>

        {/* Center Column: Game Board */}
        <div className="flex justify-center items-center lg:col-span-1 border-4 border-[#0ff] p-2 bg-black relative shadow-[8px_8px_0_#f0f]">
          <div 
            className="relative bg-black overflow-hidden"
            style={{ 
              width: GRID_SIZE * CELL_SIZE, 
              height: GRID_SIZE * CELL_SIZE,
            }}
          >
            {/* Grid lines */}
            <div 
              className="absolute inset-0 opacity-20 pointer-events-none"
              style={{
                backgroundImage: `linear-gradient(to right, #0ff 1px, transparent 1px), linear-gradient(to bottom, #0ff 1px, transparent 1px)`,
                backgroundSize: `${CELL_SIZE}px ${CELL_SIZE}px`
              }}
            />

            {/* Snake */}
            {snake.map((segment, index) => {
              const isHead = index === 0;
              return (
                <div
                  key={`${segment.x}-${segment.y}-${index}`}
                  className={`absolute ${isHead ? 'bg-[#0ff]' : 'bg-[#0ff]/70'}`}
                  style={{
                    left: segment.x * CELL_SIZE,
                    top: segment.y * CELL_SIZE,
                    width: CELL_SIZE,
                    height: CELL_SIZE,
                    border: '1px solid #000'
                  }}
                />
              );
            })}

            {/* Food */}
            <div
              className="absolute bg-[#f0f] animate-pulse"
              style={{
                left: food.x * CELL_SIZE,
                top: food.y * CELL_SIZE,
                width: CELL_SIZE,
                height: CELL_SIZE,
                border: '1px solid #000'
              }}
            />

            {/* Game Over Overlay */}
            {gameOver && (
              <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center z-20 border-2 border-[#f0f]">
                <h3 className="text-5xl text-[#f0f] glitch mb-4" data-text="FATAL_ERROR">
                  FATAL_ERROR
                </h3>
                <p className="text-[#0ff] text-xl mb-8">{'>'} ENTITY_COLLISION</p>
                <button 
                  onClick={resetGame}
                  className="px-6 py-3 bg-[#0ff] text-black hover:bg-[#f0f] hover:text-white transition-colors text-3xl font-bold"
                >
                  [ REBOOT_SYSTEM ]
                </button>
              </div>
            )}
            
            {!gameStarted && !gameOver && (
              <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-20">
                <p className="text-3xl text-[#0ff] animate-pulse">{'>'} AWAITING_INIT</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Audio Uplink */}
        <div className="flex flex-col border-2 border-[#f0f] p-6 bg-black/90 shadow-[4px_4px_0_#0ff]">
          <h2 className="text-3xl text-[#f0f] mb-6 border-b-2 border-[#f0f] pb-2">{'>'} AUDIO_UPLINK</h2>
          
          <div className="mb-8">
            <p className="text-[#0ff] text-xl mb-2">{'>'} CURRENT_STREAM:</p>
            <div className="bg-[#0ff] text-black p-3 truncate text-2xl font-bold">
              {currentTrack.title}
            </div>
            <p className="text-[#f0f] text-lg mt-2">{'>'} SRC: {currentTrack.artist}</p>
          </div>

          {/* Visualizer */}
          <div className="flex items-end gap-2 h-20 mb-8 border-2 border-[#0ff] p-2 bg-[#0ff]/10">
            {[...Array(12)].map((_, i) => (
              <div 
                key={i} 
                className={`flex-1 bg-[#f0f] ${isPlaying ? 'animate-pulse' : 'opacity-30'}`}
                style={{ 
                  height: isPlaying ? `${Math.random() * 80 + 20}%` : '10%',
                  animationDuration: `${0.1 + Math.random() * 0.3}s`,
                }}
              />
            ))}
          </div>

          <div className="grid grid-cols-3 gap-4 mb-8 text-2xl">
            <button 
              onClick={prevTrack}
              className="border-2 border-[#0ff] text-[#0ff] hover:bg-[#0ff] hover:text-black py-3 text-center transition-colors"
            >
              [ &lt;&lt; ]
            </button>
            <button 
              onClick={togglePlay}
              className="border-2 border-[#f0f] text-[#f0f] hover:bg-[#f0f] hover:text-black py-3 text-center transition-colors"
            >
              {isPlaying ? '[ PAUSE ]' : '[ PLAY ]'}
            </button>
            <button 
              onClick={nextTrack}
              className="border-2 border-[#0ff] text-[#0ff] hover:bg-[#0ff] hover:text-black py-3 text-center transition-colors"
            >
              [ &gt;&gt; ]
            </button>
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex justify-between text-2xl">
              <span className="text-[#0ff]">{'>'} VOL_LVL:</span>
              <span className="text-[#f0f]">{isMuted ? 'MUTE' : Math.round(volume * 100) + '%'}</span>
            </div>
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setIsMuted(!isMuted)} 
                className="border-2 border-[#0ff] px-4 py-1 text-xl hover:bg-[#0ff] hover:text-black transition-colors"
              >
                [M]
              </button>
              <input 
                type="range" 
                min="0" 
                max="1" 
                step="0.01" 
                value={isMuted ? 0 : volume}
                onChange={(e) => {
                  setVolume(parseFloat(e.target.value));
                  if (isMuted) setIsMuted(false);
                }}
                className="w-full"
              />
            </div>
          </div>
        </div>
      </div>

      <audio 
        ref={audioRef}
        src={currentTrack.url}
        onEnded={handleTrackEnded}
        className="hidden"
      />
    </div>
  );
}
