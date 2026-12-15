import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Camera,
  Check,
  ChevronUp,
  CirclePlay,
  Clock3,
  Image as ImageIcon,
  Menu,
  MessageCircle,
  Moon,
  Music2,
  Pause,
  PawPrint,
  Play,
  Sparkles,
  X,
} from 'lucide-react';
import { memoryCards, poems, storyPhotos, type StoryPhoto } from '@/data/story';
import { useAmbientMusic } from '@/hooks/useAmbientMusic';

const sections = [
  { id: 'opening', label: 'Prologue' },
  { id: 'journey', label: 'The journey' },
  { id: 'message', label: 'The hello' },
  { id: 'memories', label: 'The little things' },
  { id: 'special', label: 'Why you' },
  { id: 'poetry', label: 'Shayari' },
  { id: 'surprise', label: 'The surprise' },
  { id: 'letter', label: 'The letter' },
  { id: 'final-photo', label: 'The photograph' },
  { id: 'celebration', label: 'Birthday' },
];

const starPositions = Array.from({ length: 48 }, (_, index) => ({
  left: `${(index * 37) % 100}%`,
  top: `${(index * 53) % 73}%`,
  delay: `${(index % 7) * 0.35}s`,
}));

const confettiPositions = Array.from({ length: 22 }, (_, index) => ({
  left: `${(index * 43) % 100}%`,
  delay: `${(index % 9) * 0.7}s`,
  duration: `${6 + (index % 4)}s`,
}));

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function MemoryIcon({ icon }: { icon: string }) {
  if (icon === 'music') return <Music2 size={17} strokeWidth={1.4} />;
  if (icon === 'spark') return <Sparkles size={17} strokeWidth={1.4} />;
  if (icon === 'message') return <MessageCircle size={17} strokeWidth={1.4} />;
  if (icon === 'moon') return <Moon size={17} strokeWidth={1.4} />;
  if (icon === 'paw') return <PawPrint size={17} strokeWidth={1.4} />;
  return <BookOpen size={17} strokeWidth={1.4} />;
}

function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [activeSection, setActiveSection] = useState('opening');
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<StoryPhoto | null>(null);
  const [selectedMemory, setSelectedMemory] = useState<number | null>(null);
  const [poemIndex, setPoemIndex] = useState(0);
  const [letterOpen, setLetterOpen] = useState(false);
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const isMuted = true;
  const [cursor, setCursor] = useState({ x: -30, y: -30 });
  const [cursorHover, setCursorHover] = useState(false);
  const openingRef = useRef<HTMLElement>(null);
  const { isPlaying, isSupported, toggleMusic } = useAmbientMusic();

  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoading(false), 1300);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const current = sections.reduce((closest, section) => {
        const element = document.getElementById(section.id);
        if (!element) return closest;
        const distance = Math.abs(element.getBoundingClientRect().top - 120);
        return distance < closest.distance ? { id: section.id, distance } : closest;
      }, { id: 'opening', distance: Number.POSITIVE_INFINITY });
      setActiveSection(current.id);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      setCursor({ x: event.clientX, y: event.clientY });
      const target = event.target as HTMLElement;
      setCursorHover(Boolean(target.closest('button, a, figure, .memory-card, .envelope')));
      if (openingRef.current && window.innerWidth > 800) {
        const x = (event.clientX / window.innerWidth - 0.5) * 18;
        openingRef.current.style.setProperty('--parallax', `${x}px`);
      }
    };
    window.addEventListener('pointermove', handlePointerMove);
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, []);

  const progress = useMemo(() => {
    const index = sections.findIndex((section) => section.id === activeSection);
    return `${Math.max(8, ((index + 1) / sections.length) * 100)}%`;
  }, [activeSection]);

  const goToNextPoem = () => setPoemIndex((index) => (index + 1) % poems.length);

  return (
    <main className="story-shell">
      <div className={`preloader ${isLoading ? '' : 'is-ready'}`} aria-hidden={!isLoading}>
        <div className="preloader-inner">
          <div className="preloader-mark" />
          <span className="preloader-kicker">A story by Varun</span>
          <h1 className="preloader-title">Every beautiful story begins somewhere...</h1>
          <p className="preloader-subtitle">Preparing something special for Ajita.</p>
          <div className="preloader-line"><span /></div>
        </div>
      </div>

      <div className={`custom-cursor ${cursorHover ? 'is-hovering' : ''}`} style={{ left: cursor.x, top: cursor.y }} />

      <header className={`top-bar ${activeSection !== 'opening' ? 'scrolled' : ''}`}>
        <button className="brand-mark" onClick={() => scrollToId('opening')} aria-label="Return to the beginning">
          <span className="brand-dot" /> A &amp; V
        </button>
        <nav className={`chapter-nav ${menuOpen ? 'mobile-open' : ''}`} aria-label="Story chapters">
          {sections.map((section) => (
            <a key={section.id} className={activeSection === section.id ? 'active' : ''} href={`#${section.id}`} onClick={() => setMenuOpen(false)}>{section.label}</a>
          ))}
        </nav>
        <div className="top-actions">
          <button className="mobile-menu-button text-button" onClick={() => setMenuOpen((open) => !open)} aria-expanded={menuOpen} aria-label="Open chapter menu"><Menu size={16} /> Chapters</button>
          <button className="text-button sound-control" onClick={toggleMusic} disabled={!isSupported} aria-label={isPlaying ? 'Pause ambient music' : 'Play ambient music'}>{isPlaying ? <Pause size={16} /> : <Play size={16} fill="currentColor" />} <span>{isPlaying ? 'Pause music' : 'Play music'}</span></button>
        </div>
      </header>

      <aside className="progress-rail" aria-label="Story progress">
        <span className="progress-label">{String(sections.findIndex((section) => section.id === activeSection) + 1).padStart(2, '0')} / 10</span>
        <div className="progress-line"><span style={{ height: progress }} /></div>
      </aside>

      <section id="opening" ref={openingRef} className="scene-section opening grain">
        <div className="stars" aria-hidden="true">
          {starPositions.map((star, index) => <span key={index} className="star" style={{ left: star.left, top: star.top, animationDelay: star.delay }} />)}
        </div>
        <div className="moon" aria-hidden="true" />
        <div className="mountain-layer back" aria-hidden="true" />
        <div className="mountain-layer mid" aria-hidden="true" />
        <div className="pines" aria-hidden="true" />
        <div className="mountain-layer front" aria-hidden="true" />
        <div className="opening-content">
          <p className="eyebrow opening-kicker">A birthday story · for Ajita</p>
          <h1 className="display-title">Some journeys bring us to <em>people.</em></h1>
          <p className="opening-copy">Somewhere along one such journey, I found a story I never expected — <strong>ours.</strong></p>
          <div className="action-row">
            <button className="primary-button" onClick={() => scrollToId('journey')}>Enter our story <ArrowUpRight size={16} /></button>
            <span className="text-button"><Clock3 size={15} /> 09 chapters</span>
          </div>
        </div>
        <button className="scroll-cue text-button" onClick={() => scrollToId('journey')}><ArrowDown size={15} /> Scroll to begin</button>
      </section>

      <section id="journey" className="chapter">
        <div className="chapter-heading">
          <div><p className="chapter-number">01 / The beginning</p><span className="eyebrow">Shimla · a journey</span></div>
          <div><h2 className="chapter-title">It all started with <em>a journey.</em></h2><p className="chapter-intro">Not with a grand entrance. With random conversations, a shared trip, and the small details that stayed long after the view changed.</p></div>
        </div>
        <div className="section-rule" />
        <div className="timeline" aria-label="The journey timeline">
          <div className="timeline-track" />
          <div className="timeline-items">
            <div className="timeline-item"><span className="timeline-dot" /><p className="timeline-date">The trip</p><h3 className="timeline-title">A new place</h3><p className="timeline-note">A journey where our conversations began.</p></div>
            <div className="timeline-item"><span className="timeline-dot" /><p className="timeline-date">Somewhere on the way</p><h3 className="timeline-title">Random talks</h3><p className="timeline-note">The kind that somehow never felt ordinary.</p></div>
            <div className="timeline-item"><span className="timeline-dot" /><p className="timeline-date">The little things</p><h3 className="timeline-title">Your perspective</h3><p className="timeline-note">The way I admired your thinking and opinions.</p></div>
            <div className="timeline-item"><span className="timeline-dot" /><p className="timeline-date">A shared rhythm</p><h3 className="timeline-title">Songs &amp; laughter</h3><p className="timeline-note">Your singing. Our shared music. The easy moments.</p></div>
            <div className="timeline-item"><span className="timeline-dot" /><p className="timeline-date">On the return</p><h3 className="timeline-title">A little closer</h3><p className="timeline-note">You wanted to sit beside me. That stayed with me.</p></div>
          </div>
        </div>
        <div className="photo-stage">
          <div className="photo-stage-note"><strong>The mountains were beautiful. The company made them memorable.</strong><p>Some photographs hold a place. These hold the beginning of a feeling.</p><button className="text-button" onClick={() => setSelectedPhoto(storyPhotos[0])}>Open the memory <ArrowRight size={15} /></button></div>
          <div className="photo-stack">
            {storyPhotos.slice(0, 3).map((photo) => <figure key={photo.src} className="photo-card" onClick={() => setSelectedPhoto(photo)}><img src={photo.src} alt={photo.alt} loading="lazy" /><figcaption><span className="photo-meta">{photo.date}</span>{photo.caption}</figcaption></figure>)}
          </div>
        </div>
        <div className="gallery-heading"><div><span className="eyebrow">The photo gallery</span><h3 className="gallery-title">Every frame keeps a little more of the journey.</h3></div><p className="gallery-intro">From the first Shimla memories to the quiet everyday moments after them, these are the dates and details I want to remember.</p></div>
        <div className="photo-gallery" aria-label="Photo gallery">
          {storyPhotos.map((photo) => <button key={photo.src} type="button" className="gallery-card" onClick={() => setSelectedPhoto(photo)}><img src={photo.src} alt={photo.alt} loading="lazy" /><span className="gallery-card-overlay"><span className="photo-meta">{photo.date}</span><strong>{photo.caption}</strong><span>{photo.category}</span></span></button>)}
        </div>
      </section>

      <section id="message" className="chapter message-section">
        <div className="message-layout">
          <div className="phone-wrap">
            <div className="phone" aria-label="Recreation of the first WhatsApp conversation">
              <div className="phone-notch" />
              <div className="phone-screen">
                <div className="chat-top"><div className="chat-avatar">A</div><div className="chat-name">Ajitamani</div><div className="chat-date">28 March 2026</div></div>
                <div className="chat-body"><div className="chat-bubble"><span>Ajitamani this side</span><small className="message-time">5:49 PM</small></div><div className="typing"><span /><span /><span /></div><div className="chat-bubble reply" style={{ animationDelay: '.9s' }}><span>Nice to meet u Ajitamani. Varun this side.</span><small className="message-time">5:50 PM</small></div></div>
              </div>
            </div>
          </div>
          <div className="message-copy"><p className="chapter-number">02 / The first message</p><h2 className="chapter-title">One little <em>hello.</em></h2><p className="message-quote">“Funny how one little hello can become the beginning of so many memories.”</p><div className="section-rule" /><p className="chapter-intro">28 March 2026 · 5:49 PM. Two introductions on a screen, before either of us knew how many chapters would follow.</p></div>
        </div>
      </section>

      <section id="memories" className="chapter alt">
        <div className="chapter-heading"><div><p className="chapter-number">03 / The little things</p><span className="eyebrow">A memory universe</span></div><div><h2 className="chapter-title">Perhaps the smallest things become the <em>biggest memories.</em></h2><p className="chapter-intro">Tap a constellation. Every card keeps one detail close — because the details were always the point.</p></div></div>
        <div className="memory-universe"><div className="memory-grid">{memoryCards.map((memory, index) => <button key={memory.title} className={`memory-card ${selectedMemory === index ? 'selected' : ''}`} onClick={() => setSelectedMemory(selectedMemory === index ? null : index)}><span className="memory-icon"><MemoryIcon icon={memory.icon} /></span><span className="memory-title">{memory.title}</span><span className="memory-preview">{memory.preview}</span><span className="memory-reveal">{memory.reveal}</span></button>)}</div></div>
      </section>

      <section id="special" className="chapter">
        <div className="editorial"><div className="editorial-left"><p className="chapter-number">04 / Why you</p><h2 className="chapter-title">There are so many little things I <em>admire.</em></h2><p className="chapter-intro">Not a list of perfect words. Just the real ones that come to mind when I think of you.</p></div><div className="editorial-list"><div className="editorial-item"><span className="editorial-index">01</span><div><h3>Your personality</h3><p>There is an individuality in you that never asks for permission to exist.</p></div></div><div className="editorial-item"><span className="editorial-index">02</span><div><h3>Your intelligence</h3><p>The way you think, question, and make an ordinary conversation feel worth keeping.</p></div></div><div className="editorial-item"><span className="editorial-index">03</span><div><h3>Your voice</h3><p>Your singing, your opinions, your random reactions — each one unmistakably you.</p></div></div><div className="editorial-item"><span className="editorial-index">04</span><div><h3>Your curiosity</h3><p>You make room for new things, and somehow make other people want to look closer too.</p></div></div><div className="editorial-item"><span className="editorial-index">05</span><div><h3>The everyday you</h3><p>Sometimes the best part is simply hearing about your day and laughing at something silly.</p></div></div></div></div>
      </section>

      <section id="poetry" className="chapter poetry grain"><div className="poetry-inner"><p className="chapter-number">05 / Shayari</p><span className="eyebrow">For the feeling between the lines</span><div className="poem-tabs" role="tablist" aria-label="Poems">{poems.map((_, index) => <button key={index} className={`poem-tab ${poemIndex === index ? 'active' : ''}`} onClick={() => setPoemIndex(index)} role="tab" aria-selected={poemIndex === index}>{String(index + 1).padStart(2, '0')}</button>)}</div><div className="poem-text" key={poemIndex}>{poems[poemIndex]}</div><div className="poem-credit">— for Aju, always</div><button className="text-button" onClick={goToNextPoem} style={{ marginTop: 35 }}>Next verse <ArrowRight size={15} /></button></div></section>

      <section id="surprise" className="chapter surprise">
        <div className="chapter-heading"><div><p className="chapter-number">06 / The surprise</p><span className="eyebrow">A saved moment</span></div><div><h2 className="chapter-title">Aju, I saved something <em>for you.</em></h2><p className="chapter-intro">Some surprises need a little ceremony. Open the envelope when you are ready.</p></div></div>
        <div className="surprise-layout"><div><button className={`envelope ${envelopeOpen ? 'open' : ''}`} onClick={() => setEnvelopeOpen(true)} aria-label={envelopeOpen ? 'Surprise opened' : 'Open your surprise'}><span className="envelope-body" /><span className="envelope-flap" /><span className="envelope-seal">{envelopeOpen ? <Check size={17} /> : <Play size={15} fill="currentColor" />}</span></button>{!envelopeOpen && <p className="eyebrow" style={{ textAlign: 'center', marginTop: 25 }}>Open your surprise</p>}</div>{envelopeOpen && <div className="surprise-film"><div className="film-reel"><span /><span /><span /><span /><span /><span /><span /></div><div className="film-fallback"><h3>The film is still waiting for its place.</h3><p>No birthday video was included with the photographs, so I have kept this moment honest rather than inventing one. The surprise is ready whenever you add the real film.</p><button className="text-button" onClick={() => setEnvelopeOpen(false)}><Pause size={15} /> Close the envelope</button></div></div>}</div>
      </section>

      <section id="letter" className="chapter letter"><div className="letter-wrap"><div className="chapter-heading"><div><p className="chapter-number">07 / The letter</p><span className="eyebrow">Something I wanted to tell you</span></div><div><h2 className="chapter-title">Words, finally <em>unfolding.</em></h2><p className="chapter-intro">Take this at your own pace. It is not meant to be rushed.</p></div></div><div className={`letter-paper ${letterOpen ? '' : 'closed'}`}><h3 className="letter-heading">My dearest Ajita,</h3><div className="letter-body"><p><strong>Happy Birthday, Aju.</strong></p><p>I don't know if I'll ever find the perfect words to explain how much you mean to me. But today, I want to try.</p><p>I still think about that first little hello on 28 March 2026 at 5:49 PM — “Ajitamani this side.” It looked like such a small message then. I could not have known it would become the beginning of so many conversations, memories, and reasons to smile.</p><p>When I remember our Shimla journey, I remember more than the places we saw. I remember the random conversations while travelling, the discussion about visiting a church, and the way I kept noticing how thoughtfully you looked at things. I admired your perspective before I had the words to say so.</p><p>I remember your singing, the music we both liked, and how easily a quiet moment could become something memorable. I remember the little details that made the journey feel like ours — the laughter, the conversations that wandered, and the feeling that time passed differently when I was sitting near you.</p><p>Some of my favourite memories are the ones that would sound strange to anyone else: the monkey dream, the legendary coma-sleep conversation, Ajax, vocabulary discussions, and the silly arguments that somehow ended in laughter. With you, even the most random subject could become a story I wanted to keep.</p><p>And I still smile when I remember that you started liking my personality enough to want to sit beside me on the return journey. It was a small thing, maybe, but it meant a lot to me. Sometimes a person becomes special through exactly those quiet choices.</p><p>I admire your intelligence, your individuality, your curiosity, and the way your thoughts are always unmistakably your own. I hope you never stop being yourself, chasing your dreams, discovering new things, and finding reasons to smile.</p><p>I know no relationship or person is perfect. What matters to me is that we keep learning, communicating, understanding each other, and treating each other with kindness. I do not need every day to be extraordinary. I treasure hearing about your day, laughing at something silly, sharing random thoughts, and making memories without planning them.</p><p>On your birthday, I wish you happiness that stays, dreams that come true, strength for every difficult day, and countless reasons to feel proud of yourself.</p><p>Thank you for being part of my story — and for making an ordinary journey feel like the beginning of something I will always remember.</p><p><strong>Happy Birthday, Aju.</strong></p><p className="letter-signoff">With all my affection,<br />Varun.</p></div></div><div className="letter-action"><button className="primary-button" onClick={() => setLetterOpen((open) => !open)}>{letterOpen ? 'Fold the letter' : 'Open the letter'} <ArrowUpRight size={16} /></button></div></div></section>

      <section id="final-photo" className="final-photo grain"><div className="final-photo-inner"><div className="final-photo-frame"><img src={storyPhotos[2].src} alt="Ajita and Varun smiling together" loading="lazy" /><span className="final-photo-caption">The story so far</span></div><div className="final-lines"><span>Some memories don't need</span><span>perfect words.</span><span>They just need to be remembered.</span></div></div></section>

      <section id="celebration" className="celebration grain"><div className="confetti" aria-hidden="true">{confettiPositions.map((item, index) => <span key={index} style={{ left: item.left, animationDelay: item.delay, animationDuration: item.duration }} />)}</div><div className="celebration-content"><div className="cake"><div className="candle"><span className="flame" /></div><div className="cake-base" /></div><p className="eyebrow">A wish for you</p><h2 className="celebration-title">Happy Birthday, <em>Ajita.</em></h2><p className="celebration-copy">Out of all the places life could have taken me, I'm grateful one of its journeys led me to you.</p><p className="celebration-signoff">Our story is still being written.<br />Always wishing the best for you,<br />Varun.</p><button className="text-button" onClick={() => scrollToId('opening')} style={{ marginTop: 45 }}><ChevronUp size={15} /> Replay the story</button><p className="footer-note">Made from the memories that matter</p></div></section>

      {selectedPhoto && <div className="lightbox" role="dialog" aria-modal="true" aria-label={selectedPhoto.caption} onClick={() => setSelectedPhoto(null)}><button className="lightbox-close" onClick={() => setSelectedPhoto(null)} aria-label="Close photograph"><X size={25} /></button><img src={selectedPhoto.src} alt={selectedPhoto.alt} onClick={(event) => event.stopPropagation()} /><p className="lightbox-caption">{selectedPhoto.caption}</p></div>}
    </main>
  );
}

export default App;
