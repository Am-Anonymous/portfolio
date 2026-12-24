import { useEffect, useState } from 'react';

export default function ScrollProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const updateProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(scrollable > 0 ? Math.min(Math.max(window.scrollY / scrollable, 0), 1) : 0);
    };

    window.addEventListener('scroll', updateProgress, { passive: true });
    return () => window.removeEventListener('scroll', updateProgress);
  }, []);

  return (
    <div aria-hidden="true" className="fixed left-0 top-0 z-50 h-0.5 w-full">
      <div
        className="h-full origin-left bg-green-400"
        style={{ transform: `scaleX(${progress})` }}
      />
    </div>
  );
}
