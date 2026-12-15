# Project memory

## Product intent & audience

- Single-audience personal gift site: a cinematic 3D birthday experience for Ajita, authored by Varun — not a product site.
- Story arc: 3D mountain opening (journey from Shimla) → chapter navigation → memory gallery/photos → first-message recreation → memory universe cards → poetry → video surprise → heartfelt letter → final photograph reveal → birthday cake finale → replay.
- Audience is one person on likely mobile or desktop; intimate, sequential narrative experience rather than a multipage site.
- Media is creator-swappable via centralized config (`src/data/story.ts`, `gallery.ts`, `media.ts`); photos/video/audio paths must be replaceable without touching components.

## Brand personality & voice

- Sincere, warm, deeply personal — "someone who remembers the smallest details"; explicitly avoids feeling like an AI-generated template.
- Emotional beats favor restraint: short, simple lines over ornate copy.
- Honest presentation: missing media gets an elegant truthful fallback, never fake content or pretend playback.
- Second-person intimate address throughout ("Something I wanted to tell you.").
- Captions are specific, dated, story-driven; letter text cites concrete shared memories rather than broad summary paragraphs.

## Visual design & UX direction

- Palette/mood: warm cream paper, gold accents, soft vignettes, warm cinematic lighting, film grain on photo moments.
- Typography: handwritten-style headings paired with elegant serif body text; responsive type scale.
- Signature components: 3D envelope/film-reel opening ("Open your surprise"), unfoldable letter with paper texture, interactive 3D photo cards, animated cake with candles + gold particles + floating stars + soft confetti (never cartoonish).
- Motion: cinematic camera transitions, scroll-triggered reveals, slow zoom on final photograph, particle chapter separators; elegant but never forcing visitors through slow waits.
- Interactions: custom cursor (desktop only, native on touch), progress indicator, chapter menu, timeline, hidden star easter egg, keyboard navigation, back-to-top, header music play/pause control.
- Gallery patterns: chronological sort with category labels (e.g. journey, shared moments, everyday memories), lightbox for every photo, responsive on mobile/desktop.
- Fallbacks: graceful 2D fallback if WebGL unavailable; usability always outranks effects.

## Decisions, constraints & rationale

- Stack: vite-react + Three.js + GSAP + Tailwind; `@/` alias per `.bolt/prompt` global instructions.
- Heartfelt letter sourced only from creator-provided story details: the first 5:49 PM message, Shimla conversations, the church discussion, singing and shared music, the return journey, Ajax, the monkey dream, vocabulary discussions, and silly arguments. No invented details.
- Gallery photo records carry a date field; captions and dates live in centralized photo data, sourced from filenames and creator-provided story details — never invented. Gallery expanded from 3 to all supplied photographs, sorted chronologically by filename-embedded dates.
- No video or audio files were supplied; video surprise ships a polished honest fallback — no placeholder media faked as real. Config-driven paths ready for real assets.
- Background music: since no audio file exists, a lightweight original ambient score is generated in the browser (procedural audio engine) with explicit play/pause controls in the header; starts only on user tap (respects autoplay restrictions), pauses cleanly, and doesn't interrupt the story. When a real track is supplied, swap the engine for a file-based player with the same controls.
- Five real supplied photographs are the authentic assets used across gallery and photo moments.
- Video player spec when real asset exists: custom controls, poster, keyboard accessible, no autoplay audio, loading state, missing-video fallback.
- Audio fades in/out; per-chapter optional tracks remain a possibility; site fully functional without it.
- Performance: reduced particles/resolution on mobile, lazy loading, single animation loop, Intersection Observer visibility management, resource cleanup, reduced-motion support.
- Built in staged passes (identity → 3D opening → story → gallery → video/letter → finale → polish) with error/responsive checks after each stage.

## Open questions & assumptions

- Caption specificity derives from filenames and the trip story provided; deeper per-photo details (locations, people, full dates) may need creator confirmation.
- Real birthday video and interaction sound effects are still missing; waiting on creator files for `public/videos/`. Video poster image not yet provided.
- Procedural ambient music is an interim solution; a creator-supplied music track could replace it — confirm preference.
- Hidden star message content is referenced ("for Aju") but exact wording may need creator confirmation.
- Sequential chapter flow assumed as primary UX; non-linear menu exists but the authored arc is ideal for first-time visitors.
- Final photograph choice for the closing reveal: using supplied real photographs; confirm the intended final frame.
- Verify factual accuracy of each named memory in the letter (5:49 PM, Ajax, monkey dream, etc.) with the creator.