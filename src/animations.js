import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);

const root = document.documentElement;
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

// Werkt altijd, ook zonder animaties: actieve sectie in het menu.
function initActiveNav() {
  const links = $$('[data-nav]');
  const sections = $$('main section[id]');
  if (!links.length || !sections.length) return;

  let ticking = false;
  const update = () => {
    ticking = false;
    // De laatste sectie waarvan de bovenkant boven het midden van het scherm zit.
    const middle = window.innerHeight * 0.5;
    const current = sections.filter((section) => section.getBoundingClientRect().top <= middle).pop() || sections[0];
    // Secties zonder eigen menu-optie lichten de optie erboven op.
    const parent = { 'wat-we-doen': 'samenwerkingen', volg: 'tarieven' };
    const id = parent[current.id] || current.id;
    links.forEach((link) => link.classList.toggle('is-active', link.dataset.nav === id));
  };
  const request = () => {
    if (!ticking) requestAnimationFrame(update);
    ticking = true;
  };
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
  update();
}

// Geeft een opruimfunctie terug, zodat alles netjes stopt als iemand "minder beweging" aanzet.
function initSmoothScroll() {
  const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
  const raf = (time) => lenis.raf(time * 1000);
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);

  // Menu- en scroll-hint-links via Lenis. De skip-link blijft gewoon (focus moet meegaan).
  const links = $$('.topbar a[href^="#"], .scroll-hint');
  const onClick = (event) => {
    const href = event.currentTarget.getAttribute('href');
    const target = $(href);
    if (!target) return;
    event.preventDefault();
    lenis.scrollTo(target.id === 'home' ? 0 : target);
    history.replaceState(null, '', href);
    // Toetsenbordfocus mee naar de sectie, zonder dat de browser zelf gaat springen.
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  };
  links.forEach((link) => link.addEventListener('click', onClick));

  // Topbar weg bij naar beneden scrollen, terug bij omhoog.
  const topbar = $('[data-topbar]');
  const showTopbar = () => topbar?.classList.remove('is-hidden');
  lenis.on('scroll', ({ scroll, direction }) => {
    topbar?.classList.toggle('is-hidden', direction === 1 && scroll > 200);
  });
  topbar?.addEventListener('focusin', showTopbar);

  return () => {
    links.forEach((link) => link.removeEventListener('click', onClick));
    topbar?.removeEventListener('focusin', showTopbar);
    showTopbar();
    gsap.ticker.remove(raf);
    gsap.ticker.lagSmoothing(500, 33);
    lenis.destroy();
  };
}

function introTimeline() {
  const logo = $('[data-logo-img]');
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  if (logo && !$('[data-logo]').classList.contains('logo--missing')) {
    tl.to(logo, { '--m1': 120, duration: 0.7, ease: 'power2.inOut' }, 0.15)
      .to(logo, { '--m2': 120, duration: 0.75, ease: 'power2.inOut' }, '-=0.3')
      .to(logo, { '--m3': 120, duration: 0.75, ease: 'power2.inOut' }, '-=0.3');

    $$('.drop').forEach((drop, index) => {
      tl.fromTo(
        drop,
        { opacity: 0, y: 0, scaleY: 0.4 },
        {
          keyframes: [
            { opacity: 1, scaleY: 1, duration: 0.25 },
            { y: gsap.utils.random(50, 110), scaleY: 1.4, duration: 0.9, ease: 'power2.in' },
            { opacity: 0, duration: 0.2 },
          ],
        },
        1.6 + index * 0.35,
      );
    });
  } else {
    gsap.set(logo, { '--m1': 120, '--m2': 120, '--m3': 120 });
  }

  tl.fromTo('[data-hero]', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.12 }, logo ? 1.35 : 0);
  return tl;
}

function initHeadings() {
  $$('[data-split]').forEach((heading) => {
    SplitText.create(heading, {
      type: 'words',
      wordsClass: 'word',
      autoSplit: true,
      onSplit(self) {
        return gsap.fromTo(
          self.words,
          { opacity: 0, yPercent: 60, rotate: () => gsap.utils.random(-8, 8) },
          {
            opacity: 1,
            yPercent: 0,
            // Blijft een fractie scheef staan, zoals de letters in het logo.
            rotate: (index) => (index % 2 ? 1.2 : -1.2),
            duration: 0.9,
            ease: 'back.out(1.6)',
            stagger: 0.08,
            scrollTrigger: { trigger: heading, start: 'top 85%', once: true },
          },
        );
      },
    });
  });
}

function initReveals() {
  $$('[data-reveal]').forEach((element) => {
    gsap.from(element, {
      opacity: 0,
      y: 40,
      duration: 0.9,
      ease: 'power3.out',
      scrollTrigger: { trigger: element, start: 'top 88%', once: true },
    });
  });

  // Penseelstreep onder de quotes tekent zichzelf.
  $$('.quote').forEach((quote) => {
    const path = $('path', quote);
    gsap.fromTo(path, { strokeDashoffset: 1 }, {
      strokeDashoffset: 0,
      duration: 0.8,
      ease: 'power2.inOut',
      scrollTrigger: { trigger: quote, start: 'top 80%', once: true },
    });
  });

  gsap.from('[data-work] li', {
    opacity: 0,
    x: -60,
    rotate: -3,
    duration: 0.8,
    ease: 'power3.out',
    stagger: 0.09,
    scrollTrigger: { trigger: '[data-work]', start: 'top 85%', once: true },
  });

  gsap.from('[data-socials] li', {
    opacity: 0,
    y: 30,
    duration: 0.7,
    ease: 'power3.out',
    stagger: 0.08,
    scrollTrigger: { trigger: '[data-socials]', start: 'top 88%', once: true },
  });
}

// 300 views wordt doorgestreept, daarna telt het op naar 1,8 miljoen.
function initStatement() {
  const statement = $('[data-statement]');
  const counter = $('[data-count]');
  if (!statement || !counter) return;

  const finalText = counter.textContent;
  const strike = $('.statement__old path', statement);
  const format = new Intl.NumberFormat('nl-NL');
  const state = { value: 300 };

  gsap.set(strike, { strokeDashoffset: 1 });
  counter.textContent = '300';

  const tl = gsap.timeline({ scrollTrigger: { trigger: statement, start: 'top 70%', once: true } });
  tl.from(statement, { opacity: 0, y: 60, duration: 0.8, ease: 'power3.out' })
    .to(strike, { strokeDashoffset: 0, duration: 0.5, ease: 'power2.inOut' })
    .to(state, {
      value: 1800000,
      duration: 1.8,
      ease: 'expo.inOut',
      onUpdate: () => { counter.textContent = format.format(Math.round(state.value)); },
    }, '+=0.1')
    .call(() => { counter.textContent = finalText; })
    .fromTo(counter, { scale: 1.12, rotate: -3 }, { scale: 1, rotate: 0, duration: 0.6, ease: 'elastic.out(1, 0.45)' });

  return () => { counter.textContent = finalText; };
}

// Grote footertekst vult zich terwijl je naar het einde scrollt.
function initFooter() {
  const big = $('[data-footer-big]');
  if (!big) return;
  gsap.fromTo(big, { '--fill': '0%' }, {
    '--fill': '100%',
    ease: 'none',
    scrollTrigger: { trigger: big, start: 'top bottom', end: 'bottom bottom', scrub: true },
  });
}

// Knoppen bewegen een stukje mee met de muis.
function initMagnetic() {
  const cleanups = $$('[data-magnetic]').map((element) => {
    const xTo = gsap.quickTo(element, 'x', { duration: 0.5, ease: 'power3.out' });
    const yTo = gsap.quickTo(element, 'y', { duration: 0.5, ease: 'power3.out' });
    const onMove = (event) => {
      const rect = element.getBoundingClientRect();
      xTo((event.clientX - rect.left - rect.width / 2) * 0.3);
      yTo((event.clientY - rect.top - rect.height / 2) * 0.4);
    };
    const onLeave = () => { xTo(0); yTo(0); };
    element.addEventListener('pointermove', onMove);
    element.addEventListener('pointerleave', onLeave);
    return () => {
      element.removeEventListener('pointermove', onMove);
      element.removeEventListener('pointerleave', onLeave);
    };
  });
  return () => cleanups.forEach((cleanup) => cleanup());
}

export function initAnimations() {
  window.__dslAnimated = true;
  initActiveNav();

  const mm = gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)', (context) => {
    if (root.classList.contains('no-anim')) return undefined;
    let active = true;
    const stopScroll = initSmoothScroll();
    introTimeline();

    // Fonts eerst laden, anders klopt het splitsen van de koppen niet.
    // Via context.add, zodat ook deze animaties worden teruggedraaid bij "minder beweging".
    context.add('afterFonts', () => {
      initHeadings();
      initReveals();
      const restoreStatement = initStatement();
      initFooter();
      ScrollTrigger.refresh();
      return restoreStatement;
    });
    document.fonts.ready.then(() => { if (active) context.afterFonts(); });

    return () => {
      active = false;
      stopScroll();
    };
  });

  mm.add('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)', initMagnetic);
}
