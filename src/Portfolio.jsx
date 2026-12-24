import { MotionConfig } from 'framer-motion';
import ContactIcons from './components/ContactIcons';
import ContactSection from './components/ContactSection';
import Header from './components/Header';
import Intro from './components/Intro';
import MatrixRain from './components/MatrixRain';
import Projects from './components/Projects';
import ScrollProgress from './components/ScrollProgress';
import Skills from './components/Skills';
import Timeline from './components/Timeline';
import useClickEffects from './components/useClickEffects';
import { name } from './data/profile';

export default function Portfolio() {
  const [soundOn, toggleSound] = useClickEffects();

  return (
    <MotionConfig reducedMotion="user">
      <MatrixRain />
      <ScrollProgress />
      <Header soundOn={soundOn} onToggleSound={toggleSound} />

      <main className="relative z-10">
        <Intro />
        <div className="content-shade">
          <Skills />
          <Projects />
          <Timeline />
          <ContactSection />
        </div>
      </main>

      {/* Only where the page margin is wide enough that the icons cover nothing */}
      <ContactIcons className="fixed left-6 top-1/2 z-20 hidden -translate-y-1/2 flex-col gap-3 xl:flex" />

      <footer className="relative z-10 border-t border-green-500/30 bg-black/80 text-sm text-green-500">
        <div className="page-width flex flex-col gap-3 py-8 sm:flex-row sm:justify-between">
          <p>
            © {new Date().getFullYear()} {name.join(' ')} — All rights reserved
          </p>
          <a href="#top" className="hover:text-green-400">
            Back to top ↑
          </a>
        </div>
      </footer>
    </MotionConfig>
  );
}
