import { useEffect, useState } from 'react';
import { makeWave } from './MatrixRain';

const STORAGE_KEY = 'click-sound';
const TAP_DISTANCE = 10; // px a pointer may drift and still count as a click

const isSoundOn = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'off';
  } catch {
    return true; // storage is blocked
  }
};

const saveSoundOn = (soundOn) => {
  try {
    localStorage.setItem(STORAGE_KEY, soundOn ? 'on' : 'off');
  } catch {
    // storage is blocked, so the choice lasts until the page closes
  }
};

function showRipple(x, y) {
  const ripple = document.createElement('span');
  ripple.className = 'click-ripple';
  ripple.style.left = `${x}px`;
  ripple.style.top = `${y}px`;
  ripple.style.backgroundColor = `hsl(${Math.floor(Math.random() * 360)}, 100%, 50%)`;
  document.body.appendChild(ripple);
  setTimeout(() => ripple.remove(), 400);
}

/** Shows a ripple, lights up the rain and plays a click sound wherever the visitor clicks or taps. */
export default function useClickEffects() {
  const [soundOn, setSoundOn] = useState(isSoundOn);

  useEffect(() => {
    const sound = soundOn ? new Audio(`${process.env.PUBLIC_URL}/click.mp3`) : null;
    let start = null;

    const handleDown = (e) => {
      start = { x: e.clientX, y: e.clientY };
    };

    const handleUp = (e) => {
      if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) < TAP_DISTANCE) {
        showRipple(e.clientX, e.clientY);
        makeWave(e.clientX, e.clientY);
        if (sound) {
          sound.currentTime = 0;
          sound.play().catch(() => {}); // the browser may block audio
        }
      }
      start = null;
    };

    document.addEventListener('pointerdown', handleDown);
    document.addEventListener('pointerup', handleUp);
    return () => {
      document.removeEventListener('pointerdown', handleDown);
      document.removeEventListener('pointerup', handleUp);
    };
  }, [soundOn]);

  const toggleSound = () => {
    saveSoundOn(!soundOn);
    setSoundOn(!soundOn);
  };

  return [soundOn, toggleSound];
}
