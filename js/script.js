const revealTargets = document.querySelectorAll("[data-reveal], .fade-up");
const siteHeader = document.querySelector(".site-header");

document.addEventListener("DOMContentLoaded", () => {
  const currentPage = window.location.pathname.split("/").pop().toLowerCase();
  const shouldActivateProjects = currentPage === "projects.html" || /^project-.+\.html$/.test(currentPage);

  document.querySelectorAll(".site-nav").forEach((nav) => {
    const pill = nav.querySelector(".nav-pill");
    const links = nav.querySelectorAll(".nav-link");
    if (shouldActivateProjects) {
      links.forEach((link) => {
        const isProjectsLink = link.textContent.trim() === "Projects";
        link.classList.toggle("active", isProjectsLink);
        if (isProjectsLink) {
          link.setAttribute("aria-current", "page");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    }

    const activeLink = nav.querySelector(".nav-link.active");
    let hoveredLink = null;

    if (!pill || !activeLink) {
      return;
    }

    function movePill(target) {
      if (!target) return;
      pill.style.width = `${target.offsetWidth}px`;
      pill.style.transform = `translateX(${target.offsetLeft}px)`;
    }

    pill.style.transition = "none";
    movePill(activeLink);
    pill.getBoundingClientRect();
    pill.style.removeProperty("transition");
    nav.classList.add("is-ready");

    const updatePill = () => movePill(hoveredLink || activeLink);

    links.forEach((link) => {
      link.addEventListener("pointerenter", () => {
        hoveredLink = link;
        movePill(link);
      });
      link.addEventListener("click", () => {
        hoveredLink = link;
        movePill(link);
      });
    });

    nav.addEventListener("pointerleave", () => {
      hoveredLink = nav.contains(document.activeElement) && document.activeElement instanceof HTMLAnchorElement
        ? document.activeElement
        : null;
      updatePill();
    });

    nav.addEventListener("focusin", (event) => {
      if (event.target instanceof HTMLAnchorElement) {
        hoveredLink = event.target;
        movePill(event.target);
      }
    });

    nav.addEventListener("focusout", (event) => {
      if (!nav.contains(event.relatedTarget)) {
        hoveredLink = null;
        updatePill();
      }
    });

    window.addEventListener("resize", updatePill);
    if (document.fonts?.ready) {
      document.fonts.ready.then(updatePill);
    }
  });
});

if (siteHeader) {
  const updateHeader = () => {
    siteHeader.classList.toggle("is-scrolled", window.scrollY > 8);
  };

  window.addEventListener("scroll", updateHeader, { passive: true });
  updateHeader();
}

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if ("IntersectionObserver" in window && !prefersReducedMotion.matches) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
      .forEach((entry, index) => {
        entry.target.style.setProperty("--reveal-delay", `${Math.min(index * 90, 360)}ms`);
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
  }, {
    threshold: 0.01,
    rootMargin: "40px 0px 80px 0px"
  });

  document.documentElement.classList.add("reveal-ready");
  revealTargets.forEach((target) => revealObserver.observe(target));

  const revealVisibleTargets = () => {
    revealTargets.forEach((target) => {
      if (target.classList.contains("is-visible")) return;
      const rect = target.getBoundingClientRect();
      const inOrNearViewport = rect.bottom > -40 && rect.top < window.innerHeight + 80;
      if (inOrNearViewport) {
        target.style.setProperty("--reveal-delay", "0ms");
        target.classList.add("is-visible");
        revealObserver.unobserve(target);
      }
    });
  };

  requestAnimationFrame(revealVisibleTargets);
  window.addEventListener("load", revealVisibleTargets, { once: true });
  window.addEventListener("pageshow", () => requestAnimationFrame(revealVisibleTargets));
  window.addEventListener("hashchange", () => requestAnimationFrame(revealVisibleTargets));
}

const questList = document.querySelector(".quest-list");

if (questList) {
  const items = [...questList.querySelectorAll("[data-quest-item]")];
  const action = document.querySelector("[data-quest-action]");
  const xpCounter = document.querySelector("[data-quest-xp]");
  const percentCounter = document.querySelector("[data-quest-percent]");
  const rankTitle = document.querySelector("[data-quest-rank]");
  const progress = document.querySelector(".quest-progress");
  const progressFill = document.querySelector("[data-quest-fill]");
  const completion = document.querySelector("[data-quest-complete]");

  function updateProgress() {
    const completedCount = items.filter((item) => item.classList.contains("completed")).length;
    const xp = completedCount * 25;
    const percent = xp;
    const level = Math.min(4, Math.floor(xp / 25) + 1);
    const ranks = ["OBSERVER", "EXPLORER", "MAKER", "BUILDER"];
    const allCompleted = completedCount === items.length;

    xpCounter.textContent = `${xp} / 100 XP`;
    percentCounter.textContent = `${percent}%`;
    rankTitle.textContent = `LVL ${String(level).padStart(2, "0")} — ${ranks[level - 1]}`;
    progress.setAttribute("aria-valuenow", String(percent));
    progressFill.style.width = `${percent}%`;
    progressFill.classList.toggle("is-complete", allCompleted);
    action.textContent = allCompleted ? "Reset" : "Expand All";
    completion.classList.toggle("is-visible", allCompleted);
    completion.setAttribute("aria-hidden", String(!allCompleted));
  }

  function setQuestCompleted(item, completed) {
    const trigger = item.querySelector(".quest-trigger");
    item.classList.toggle("completed", completed);
    trigger.setAttribute("aria-checked", String(completed));
    trigger.setAttribute("aria-expanded", String(completed));
  }

  items.forEach((item) => {
    item.addEventListener("click", () => {
      setQuestCompleted(item, !item.classList.contains("completed"));
      updateProgress();
    });
  });

  action.addEventListener("click", () => {
    const shouldComplete = items.some((item) => !item.classList.contains("completed"));
    items.forEach((item) => setQuestCompleted(item, shouldComplete));
    updateProgress();
  });
}

if (document.getElementById('about-game-canvas')) {
  const canvas = document.getElementById('about-game-canvas');
  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('The About profile game requires a 2D canvas context.');
  }

  const stageWidth = 960;
  const stageHeight = 300;
  const groundY = 252;
  const player = {
    x: 38,
    y: groundY - 28,
    width: 26,
    height: 28,
    vx: 0,
    vy: 0,
    grounded: true,
    facing: 1,
    scaleX: 1,
    scaleY: 1,
    transitionScale: 1
  };
  const platforms = [
    { x: 295, y: 186, width: 115, height: 10, highlightTime: 0 },
    { x: 560, y: 196, width: 105, height: 10, highlightTime: 0 },
    { x: 765, y: 180, width: 120, height: 10, highlightTime: 0 }
  ];
  const blocks = [
    { x: 145, y: 168 },
    { x: 340, y: 102 },
    { x: 625, y: 122 },
    { x: 815, y: 96 }
  ].map((position) => ({
    ...position,
    width: 38,
    height: 38,
    opened: false,
    bounceTime: null,
    bounceOffset: 0,
    flashTime: null
  }));
  const portal = {
    x: 461,
    y: 182,
    width: 38,
    height: 70,
    core: { x: 473, y: 196, width: 14, height: 42 }
  };
  const profileCards = [...document.querySelectorAll('[data-game-card]')];
  const blockCount = document.querySelector('[data-game-block-count]');
  const progress = document.querySelector('[data-game-progress]');
  const progressFill = document.querySelector('[data-game-progress-fill]');
  const completion = document.querySelector('[data-game-completion]');
  const finaleOverlay = document.querySelector('[data-game-finale]');
  const replayButton = document.querySelector('[data-game-replay]');
  const enterProjectsButton = document.querySelector('[data-game-enter-projects]');
  const transitionOverlay = document.querySelector('[data-game-transition]');
  const soundButton = document.querySelector('[data-game-sound]');
  const controls = [...document.querySelectorAll('[data-game-control]')];
  const pressedKeys = new Set();
  const heldControls = new Set();
  const particles = [];
  const rings = [];
  const floatingLabels = [];
  const audioContextConstructor = window.AudioContext || window.webkitAudioContext;
  const keyboardControls = {
    ArrowLeft: 'left',
    KeyA: 'left',
    ArrowRight: 'right',
    KeyD: 'right',
    Space: 'jump',
    ArrowUp: 'jump',
    KeyW: 'jump'
  };
  const keyboardKeyControls = {
    arrowleft: 'left',
    a: 'left',
    arrowright: 'right',
    d: 'right',
    arrowup: 'jump',
    w: 'jump',
    ' ': 'jump'
  };
  const scrollKeys = new Set(['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
  const scrollKeyNames = new Set([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright']);
  let soundEnabled = false;
  let audioContext = null;
  let lastTime = 0;
  let shakeRemaining = 0;
  let finaleElapsed = null;
  let nextFinaleBurst = 0;
  let portalElapsed = null;
  let nextPortalParticle = 0;
  let isTransitioning = false;
  let transitionElapsed = 0;
  let transitionStart = null;

  function updateProfile() {
    const openedCount = blocks.filter((block) => block.opened).length;
    const complete = openedCount === blocks.length;
    blockCount.textContent = `BLOCKS: ${openedCount}/${blocks.length}`;
    progress.setAttribute('aria-valuenow', String(openedCount));
    progress.setAttribute('aria-valuetext', `${openedCount} of ${blocks.length} profile blocks unlocked`);
    progressFill.style.width = `${(openedCount / blocks.length) * 100}%`;

    profileCards.forEach((card, index) => {
      const unlocked = blocks[index].opened;
      card.classList.toggle('is-unlocked', unlocked);
      card.querySelector('.game-profile-content').setAttribute('aria-hidden', String(!unlocked));
      const lockBadge = card.querySelector('[data-game-lock-badge]');
      lockBadge.textContent = `LOCKED // HIT BLOCK ${String(index + 1).padStart(2, '0')}`;
      lockBadge.setAttribute('aria-hidden', String(unlocked));
    });

    completion.classList.toggle('is-visible', complete);
    completion.setAttribute('aria-hidden', String(!complete));
    if (complete && finaleElapsed === null) startFinale();
  }

  function startFinale() {
    finaleElapsed = 0;
    nextFinaleBurst = 0;
    portalElapsed = 0;
    nextPortalParticle = 0;
    finaleOverlay.classList.add('is-visible');
    finaleOverlay.setAttribute('aria-hidden', 'false');
    profileCards.forEach((card, index) => {
      card.style.setProperty('--finale-delay', `${index * 170}ms`);
      card.classList.add('is-finale');
    });
  }

  function startTransition() {
    const unlockedCount = blocks.filter((block) => block.opened).length;
    if (isTransitioning || unlockedCount !== 4) return;

    isTransitioning = true;
    transitionElapsed = 0;
    transitionStart = { x: player.x, y: player.y };
    player.vx = 0;
    player.vy = 0;
    player.grounded = false;
    pressedKeys.clear();
    heldControls.clear();
    controls.forEach((button) => button.classList.remove('is-held'));
    replayButton.disabled = true;
    enterProjectsButton.disabled = true;
    transitionOverlay.classList.add('is-visible');
    transitionOverlay.setAttribute('aria-hidden', 'false');
    const centerX = portal.x + portal.width / 2;
    const centerY = portal.y + portal.height / 2;
    spawnBurst(player.x + player.width / 2, player.y + player.height / 2, 20);
    spawnBurst(centerX, centerY, 20);
    rings.push({ x: centerX, y: centerY, age: 0, duration: 0.65 });

    window.setTimeout(() => {
      window.location.href = 'projects.html';
    }, 650);
  }

  function pulseCard(index) {
    const card = profileCards[index];
    card.classList.remove('is-hit');
    void card.offsetWidth;
    card.classList.add('is-hit');
    card.addEventListener('animationend', () => card.classList.remove('is-hit'), { once: true });
  }

  function playTone(frequency, type) {
    if (!soundEnabled || !audioContext) return;

    const startTime = audioContext.currentTime;
    const oscillator = audioContext.createOscillator();
    const volume = audioContext.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, startTime);
    volume.gain.setValueAtTime(0.0001, startTime);
    volume.gain.exponentialRampToValueAtTime(0.025, startTime + 0.012);
    volume.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.11);
    oscillator.connect(volume);
    volume.connect(audioContext.destination);
    oscillator.start(startTime);
    oscillator.stop(startTime + 0.12);
  }

  function spawnBurst(x, y, count, landing = false) {
    for (let index = 0; index < count; index += 1) {
      const angle = (Math.PI * 2 * index) / count;
      const speed = landing ? 0.8 + (index % 3) * 0.2 : 1.15 + (index % 4) * 0.28;
      particles.push({
        x: x + Math.cos(angle) * 2,
        y: y + Math.sin(angle) * 2,
        vx: Math.cos(angle) * speed,
        vy: landing ? -0.5 - (index % 2) * 0.25 : Math.sin(angle) * speed - 0.5,
        gravity: landing ? 0.08 : 0.12,
        life: landing ? 0.28 : 0.72,
        maxLife: landing ? 0.28 : 0.72,
        size: landing ? 2 : 3,
        shape: landing ? 'square' : 'diamond',
        color: index % 3 === 0 ? '#ffffff' : '#c9c9d0'
      });
    }
  }

  function spawnFinaleShower() {
    for (let index = 0; index < 8; index += 1) {
      const life = 1.3 + Math.random() * 0.8;
      particles.push({
        x: Math.random() * stageWidth,
        y: groundY + Math.random() * 18,
        vx: (Math.random() - 0.5) * 1.4,
        vy: -2 - Math.random() * 3.2,
        gravity: 0.025,
        life,
        maxLife: life,
        size: 2 + Math.floor(Math.random() * 3),
        shape: index % 2 === 0 ? 'diamond' : 'square',
        color: index % 3 === 0 ? '#ffffff' : '#bfc0c6'
      });
    }
  }

  function spawnPortalParticle() {
    const life = 0.65 + Math.random() * 0.35;
    particles.push({
      x: portal.x + 5 + Math.random() * (portal.width - 10),
      y: portal.y + portal.height - 4,
      vx: (Math.random() - 0.5) * 0.28,
      vy: -0.75 - Math.random() * 0.75,
      gravity: -0.025,
      life,
      maxLife: life,
      size: 2,
      shape: 'diamond',
      color: Math.random() > 0.5 ? '#ffffff' : '#c9c9d0'
    });
  }

  function hitBlock(block) {
    const wasOpened = block.opened;
    const index = blocks.indexOf(block);
    block.opened = true;
    block.bounceTime = 0;
    block.bounceOffset = -12;
    block.flashTime = 0;
    const centerX = block.x + block.width / 2;
    const centerY = block.y + block.height / 2;
    rings.push({ x: centerX, y: centerY, age: 0, duration: 0.4 });
    floatingLabels.push({
      text: wasOpened ? '+25% SYNC' : `${String(index + 1).padStart(2, '0')} // UNLOCKED`,
      x: centerX,
      y: block.y - 7,
      life: 0.9,
      maxLife: 0.9
    });
    spawnBurst(centerX, centerY, 14);
    shakeRemaining = 0.12;
    playTone(wasOpened ? 540 : 680, 'triangle');

    if (!wasOpened) {
      pulseCard(index);
      updateProfile();
    }
  }

  function jump() {
    if (player.grounded !== true) return;

    player.vy = -9.8;
    player.grounded = false;
    player.scaleX = 1.15;
    player.scaleY = 0.85;
    playTone(420, 'square');
  }

  function overlapsRect(x, y, width, height, otherX, otherY, otherWidth, otherHeight) {
    return x < otherX + otherWidth
      && x + width > otherX
      && y < otherY + otherHeight
      && y + height > otherY;
  }

  function hasGroundSupport() {
    if (player.y + player.height >= groundY - 0.5) return true;
    const supportedByPlatform = platforms.some((platform) => (
      Math.abs(player.y + player.height - platform.y) < 0.5
      && player.x + player.width > platform.x
      && player.x < platform.x + platform.width
    ));
    if (supportedByPlatform) return true;
    return blocks.some((block) => {
      const blockY = block.y + block.bounceOffset;
      return Math.abs(player.y + player.height - blockY) < 0.5
        && player.x + player.width > block.x
        && player.x < block.x + block.width;
    });
  }

  function land(y, platform = null) {
    player.y = y - player.height;
    player.vy = 0;
    player.grounded = true;
    player.scaleX = 0.85;
    player.scaleY = 1.15;
    if (platform) platform.highlightTime = 0.36;
    spawnBurst(player.x + player.width / 2, y, 4, true);
  }

  function resolveHorizontalCollisions(previousX, previousY) {
    const obstacles = blocks.map((block) => ({
      x: block.x,
      y: block.y + block.bounceOffset,
      width: block.width,
      height: block.height
    }));

    obstacles.forEach((obstacle) => {
      if (!overlapsRect(
        player.x, previousY, player.width, player.height,
        obstacle.x, obstacle.y, obstacle.width, obstacle.height
      )) return;

      const prevPlayerBottom = previousY + player.height;
      const approachingBlockBottom = player.vy < 0
        && previousY >= obstacle.y + obstacle.height - 6;
      const approachingTop = player.vy >= 0 && prevPlayerBottom <= obstacle.y + 6;
      if (approachingBlockBottom || approachingTop) return;

      if (player.x > previousX && previousX + player.width <= obstacle.x) {
        player.x = obstacle.x - player.width;
      } else if (player.x < previousX && previousX >= obstacle.x + obstacle.width) {
        player.x = obstacle.x + obstacle.width;
      } else if (player.x + player.width / 2 < obstacle.x + obstacle.width / 2) {
        player.x = obstacle.x - player.width;
      } else {
        player.x = obstacle.x + obstacle.width;
      }
      player.vx = 0;
    });
  }

  function resolveVerticalBlockCollisions(previousY) {
    const prevPlayerTop = previousY;
    const prevPlayerBottom = previousY + player.height;
    const currentPlayerBottom = player.y + player.height;

    for (const block of blocks) {
      const blockY = block.y + block.bounceOffset;
      const overlapsHorizontally = player.x + player.width > block.x
        && player.x < block.x + block.width;
      if (!overlapsHorizontally) continue;

      if (
        player.vy < 0
        && prevPlayerTop >= blockY + block.height - 6
        && player.y <= blockY + block.height
      ) {
        const strictHeadOnOverlap = player.x + player.width > block.x + 4
          && player.x < block.x + block.width - 4;
        player.y = blockY + block.height;
        player.grounded = false;
        if (strictHeadOnOverlap) {
          player.vy = 2.5;
          hitBlock(block);
        } else {
          player.vy = 0;
        }
        return true;
      }

      if (
        player.vy >= 0
        && prevPlayerBottom <= blockY + 6
        && currentPlayerBottom >= blockY
      ) {
        land(blockY);
        return true;
      }
    }

    return false;
  }

  function updateGame(dt) {
    const seconds = (dt * 16.667) / 1000;
    if (isTransitioning) {
      transitionElapsed += seconds;
      const progress = Math.min(transitionElapsed / 0.42, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const targetX = portal.x + portal.width / 2 - player.width / 2;
      const targetY = portal.y + portal.height / 2 - player.height / 2;
      player.x = transitionStart.x + (targetX - transitionStart.x) * eased;
      player.y = transitionStart.y + (targetY - transitionStart.y) * eased;
      player.transitionScale = 1 - eased * 0.92;
    } else {
      const movingLeft = pressedKeys.has('left') || heldControls.has('left');
      const movingRight = pressedKeys.has('right') || heldControls.has('right');
      const previousX = player.x;
      const previousY = player.y;

      if (movingLeft !== movingRight) {
        const direction = movingLeft ? -1 : 1;
        player.vx += direction * 0.58 * dt;
        player.facing = direction;
      } else {
        player.vx *= Math.pow(0.78, dt);
        if (Math.abs(player.vx) < 0.035) player.vx = 0;
      }
      player.vx = Math.max(-4.5, Math.min(4.5, player.vx));
      player.x = Math.max(0, Math.min(stageWidth - player.width, player.x + player.vx * dt));
      resolveHorizontalCollisions(previousX, previousY);

      if (player.grounded && !hasGroundSupport()) player.grounded = false;
      if (!player.grounded) player.vy += 0.55 * dt;
      player.y += player.vy * dt;
      resolveVerticalBlockCollisions(previousY);

      if (player.vy >= 0 && !player.grounded) {
        const previousBottom = previousY + player.height;
        const currentBottom = player.y + player.height;
        const platform = platforms.find((item) => (
          previousBottom <= item.y + 8
          && currentBottom >= item.y
          && player.x + player.width > item.x
          && player.x < item.x + item.width
        ));

        if (platform) {
          land(platform.y, platform);
        } else if (currentBottom >= groundY) {
          land(groundY);
        }
      }
    }

    player.scaleX += (1 - player.scaleX) * 0.22;
    player.scaleY += (1 - player.scaleY) * 0.22;
    player.scaleX = Math.max(0.85, Math.min(1.15, player.scaleX));
    player.scaleY = Math.max(0.85, Math.min(1.15, player.scaleY));
    if (Math.abs(player.scaleX - 1) < 0.01) player.scaleX = 1;
    if (Math.abs(player.scaleY - 1) < 0.01) player.scaleY = 1;

    platforms.forEach((platform) => {
      platform.highlightTime = Math.max(0, platform.highlightTime - seconds);
    });

    blocks.forEach((block) => {
      if (block.bounceTime !== null) {
        if (block.bounceTime === 0) {
          block.bounceTime = seconds;
        } else {
          block.bounceTime += seconds;
          block.bounceOffset = -12 * Math.exp(-9 * block.bounceTime) * Math.cos(16 * block.bounceTime);
          if (block.bounceTime > 0.48 || Math.abs(block.bounceOffset) < 0.08) {
            block.bounceOffset = 0;
            block.bounceTime = null;
          }
        }
      }
      if (block.flashTime !== null) {
        block.flashTime += seconds;
        if (block.flashTime >= 0.24) block.flashTime = null;
      }
    });

    for (let index = particles.length - 1; index >= 0; index -= 1) {
      const particle = particles[index];
      particle.life -= seconds;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vy += particle.gravity * dt;
      if (particle.life <= 0) particles.splice(index, 1);
    }

    for (let index = rings.length - 1; index >= 0; index -= 1) {
      rings[index].age += seconds;
      if (rings[index].age >= rings[index].duration) rings.splice(index, 1);
    }

    for (let index = floatingLabels.length - 1; index >= 0; index -= 1) {
      const label = floatingLabels[index];
      label.life -= seconds;
      label.y -= 0.48 * dt;
      if (label.life <= 0) floatingLabels.splice(index, 1);
    }

    shakeRemaining = Math.max(0, shakeRemaining - seconds);

    if (finaleElapsed !== null) {
      finaleElapsed += seconds;
      if (finaleElapsed < 1.8 && finaleElapsed >= nextFinaleBurst) {
        spawnFinaleShower();
        nextFinaleBurst = finaleElapsed + 0.11;
      }
    }

    if (portalElapsed !== null) {
      portalElapsed += seconds;
      if (portalElapsed >= nextPortalParticle) {
        spawnPortalParticle();
        nextPortalParticle = portalElapsed + 0.12;
      }
    }

    if (
      !isTransitioning
      && portalElapsed !== null
      && blocks.filter((block) => block.opened).length === 4
      && player.x + player.width / 2 > portal.core.x
      && player.x + player.width / 2 < portal.core.x + portal.core.width
      && player.y + player.height > portal.core.y
      && player.y < portal.core.y + portal.core.height
    ) {
      startTransition();
    }
  }

  function drawBackground() {
    context.fillStyle = '#0c0c0e';
    context.fillRect(0, 0, stageWidth, stageHeight);

    const parallaxOffset = (player.x * 0.07) % 48;
    context.lineWidth = 1;
    context.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    context.beginPath();
    for (let x = -parallaxOffset; x <= stageWidth; x += 48) {
      context.moveTo(x, 0);
      context.lineTo(x, groundY);
    }
    for (let y = 24; y < groundY; y += 36) {
      context.moveTo(0, y);
      context.lineTo(stageWidth, y);
    }
    context.stroke();

    context.font = '8px "JetBrains Mono", monospace';
    context.fillStyle = 'rgba(255, 255, 255, 0.19)';
    context.textAlign = 'left';
    context.textBaseline = 'top';
    for (let x = 0; x <= stageWidth; x += 120) {
      context.fillText(`X: ${String(x).padStart(3, '0')}`, Math.min(x + 5, stageWidth - 50), 8);
    }

    const skyline = [
      { x: 70, y: 83, width: 90, height: 86 },
      { x: 440, y: 64, width: 78, height: 105 },
      { x: 865, y: 93, width: 54, height: 76 }
    ];
    context.strokeStyle = 'rgba(255, 255, 255, 0.045)';
    skyline.forEach((building, index) => {
      const offset = (player.x * (0.025 + index * 0.012)) % 16;
      const x = building.x - offset;
      context.strokeRect(x, building.y, building.width, building.height);
      context.beginPath();
      context.moveTo(x + building.width / 2, building.y);
      context.lineTo(x + building.width / 2, building.y + building.height);
      context.moveTo(x, building.y + 27);
      context.lineTo(x + building.width, building.y + 27);
      context.moveTo(x, building.y + 54);
      context.lineTo(x + building.width, building.y + 54);
      context.stroke();
    });

    context.fillStyle = '#101012';
    context.fillRect(0, groundY, stageWidth, stageHeight - groundY);
    context.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    context.beginPath();
    context.moveTo(0, groundY + 0.5);
    context.lineTo(stageWidth, groundY + 0.5);
    context.stroke();

    context.strokeStyle = 'rgba(255, 255, 255, 0.035)';
    context.beginPath();
    for (let x = -12; x < stageWidth + 18; x += 14) {
      context.moveTo(x, groundY + 1);
      context.lineTo(x + 13, stageHeight);
    }
    context.stroke();

    context.fillStyle = 'rgba(255, 255, 255, 0.04)';
    context.fillRect(0, 0, stageWidth, 1);
  }

  function drawFinale() {
    if (finaleElapsed === null) return;

    const pulse = 0.5 + Math.sin(finaleElapsed * 3.2) * 0.5;
    blocks.forEach((block) => {
      const centerX = block.x + block.width / 2;
      context.strokeStyle = `rgba(255, 255, 255, ${0.035 + pulse * 0.055})`;
      context.lineWidth = 1;
      context.beginPath();
      context.moveTo(centerX, 5);
      context.lineTo(centerX, block.y + block.bounceOffset);
      context.stroke();
    });

    context.save();
    context.setLineDash([6, 8]);
    context.lineDashOffset = -(finaleElapsed * 28) % 14;
    context.lineWidth = 1.5;
    context.shadowColor = 'rgba(255, 255, 255, 0.8)';
    context.shadowBlur = 10;
    for (let index = 0; index < blocks.length - 1; index += 1) {
      const progress = Math.max(0, Math.min(1, (finaleElapsed - index * 0.22) / 0.48));
      if (progress === 0) continue;
      const from = blocks[index];
      const to = blocks[index + 1];
      const startX = from.x + from.width / 2;
      const startY = from.y + from.height / 2 + from.bounceOffset;
      const endX = to.x + to.width / 2;
      const endY = to.y + to.height / 2 + to.bounceOffset;
      context.strokeStyle = `rgba(255, 255, 255, ${0.28 + pulse * 0.48})`;
      context.beginPath();
      context.moveTo(startX, startY);
      context.lineTo(startX + (endX - startX) * progress, startY + (endY - startY) * progress);
      context.stroke();
    }
    context.restore();
  }

  function drawPortal() {
    if (portalElapsed === null || blocks.filter((block) => block.opened).length !== 4) return;

    const progress = Math.min(portalElapsed / 0.64, 1);
    const bounce = 1 - Math.pow(1 - progress, 3) + Math.sin(progress * Math.PI) * 0.16;
    const pulse = 0.5 + Math.sin(portalElapsed * 4.5) * 0.5;
    const centerX = portal.x + portal.width / 2;
    const bottomY = portal.y + portal.height;
    const bob = Math.sin(portalElapsed * 2.4) * 1.2;

    context.save();
    context.translate(centerX, bottomY + bob);
    context.scale(1, bounce);
    context.translate(-centerX, -bottomY);
    context.fillStyle = `rgba(255, 255, 255, ${0.035 + pulse * 0.045})`;
    roundedRect(portal.x, portal.y, portal.width, portal.height, 5);
    context.fill();
    context.shadowColor = 'rgba(255, 255, 255, 0.72)';
    context.shadowBlur = 12 + pulse * 8;
    context.strokeStyle = `rgba(255, 255, 255, ${0.38 + pulse * 0.28})`;
    context.lineWidth = 1.2;
    roundedRect(portal.x + 0.5, portal.y + 0.5, portal.width - 1, portal.height - 1, 5);
    context.stroke();
    context.shadowBlur = 0;

    const beam = context.createLinearGradient(portal.x, portal.y, portal.x, bottomY);
    beam.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
    beam.addColorStop(0.52, `rgba(255, 255, 255, ${0.34 + pulse * 0.28})`);
    beam.addColorStop(1, 'rgba(255, 255, 255, 0.1)');
    context.fillStyle = beam;
    context.fillRect(portal.x + 7, portal.y + 5, 3, portal.height - 10);
    context.fillRect(portal.x + portal.width - 10, portal.y + 5, 3, portal.height - 10);
    context.fillStyle = `rgba(255, 255, 255, ${0.14 + pulse * 0.12})`;
    context.fillRect(portal.x + portal.width / 2 - 1, portal.y + 5, 2, portal.height - 10);
    context.restore();

    context.save();
    context.globalAlpha = Math.min(portalElapsed / 0.24, 1);
    context.fillStyle = `rgba(255, 255, 255, ${0.6 + pulse * 0.3})`;
    context.shadowColor = 'rgba(255, 255, 255, 0.55)';
    context.shadowBlur = 8;
    context.font = '500 9px "JetBrains Mono", monospace';
    context.textAlign = 'center';
    context.textBaseline = 'bottom';
    context.fillText('EXIT // PROJECTS →', centerX, portal.y - 7 + bob);
    context.restore();
  }

  function drawPlatform(platform) {
    const highlight = Math.max(0, Math.min(1, platform.highlightTime / 0.36));
    context.fillStyle = '#18181b';
    context.fillRect(platform.x, platform.y, platform.width, platform.height);
    context.strokeStyle = `rgba(255, 255, 255, ${0.16 + highlight * 0.19})`;
    context.lineWidth = 1;
    context.strokeRect(platform.x + 0.5, platform.y + 0.5, platform.width - 1, platform.height - 1);
    context.strokeStyle = 'rgba(255, 255, 255, 0.045)';
    context.beginPath();
    for (let x = platform.x + 8; x < platform.x + platform.width; x += 12) {
      context.moveTo(x, platform.y + 2);
      context.lineTo(x + 5, platform.y + platform.height - 2);
    }
    context.stroke();
  }

  function roundedRect(x, y, width, height, radius) {
    context.beginPath();
    context.moveTo(x + radius, y);
    context.lineTo(x + width - radius, y);
    context.quadraticCurveTo(x + width, y, x + width, y + radius);
    context.lineTo(x + width, y + height - radius);
    context.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    context.lineTo(x + radius, y + height);
    context.quadraticCurveTo(x, y + height, x, y + height - radius);
    context.lineTo(x, y + radius);
    context.quadraticCurveTo(x, y, x + radius, y);
    context.closePath();
  }

  function drawBlock(block) {
    const y = block.y + block.bounceOffset;
    context.fillStyle = block.opened ? '#121214' : '#16161a';
    context.fillRect(block.x, y, block.width, block.height);
    if (block.flashTime !== null) {
      context.fillStyle = '#ffffff';
      context.globalAlpha = Math.max(0, 1 - block.flashTime / 0.24);
      context.fillRect(block.x, y, block.width, block.height);
      context.globalAlpha = 1;
    }
    const flash = block.flashTime === null ? 0 : Math.max(0, 1 - block.flashTime / 0.24);
    context.strokeStyle = flash > 0
      ? `rgba(255, 255, 255, ${0.35 + flash * 0.65})`
      : block.opened ? 'rgba(255, 255, 255, 0.15)' : 'rgba(255, 255, 255, 0.45)';
    context.lineWidth = 1;
    context.shadowColor = flash > 0 ? 'rgba(255, 255, 255, 0.9)' : 'rgba(255, 255, 255, 0.18)';
    context.shadowBlur = flash > 0 ? 12 : block.opened ? 0 : 7;
    context.strokeRect(block.x + 0.5, y + 0.5, block.width - 1, block.height - 1);
    context.shadowBlur = 0;
    context.fillStyle = block.opened ? '#a4a4ab' : '#e1e1e4';
    context.font = block.opened ? '500 18px "JetBrains Mono", monospace' : '500 22px "JetBrains Mono", monospace';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(block.opened ? '✓' : '?', block.x + block.width / 2, y + block.height / 2 + 1);
  }

  function drawPlayer() {
    const centerX = player.x + player.width / 2;
    const footY = player.y + player.height;
    context.save();
    context.translate(centerX, footY);
    context.scale(player.scaleX * player.transitionScale, player.scaleY * player.transitionScale);
    context.shadowColor = 'rgba(255, 255, 255, 0.2)';
    context.shadowBlur = isTransitioning ? 28 : 9;
    context.fillStyle = '#ffffff';
    roundedRect(-player.width / 2, -player.height, player.width, player.height, 6);
    context.fill();
    context.shadowBlur = 0;

    const visorX = player.facing > 0 ? 1 : -11;
    context.fillStyle = '#0a0a0a';
    roundedRect(visorX, -22, 10, 7, 2);
    context.fill();
    context.fillRect(visorX + (player.facing > 0 ? 7 : 2), -20, 1.5, 1.5);
    context.restore();
  }

  function drawParticles() {
    particles.forEach((particle) => {
      const alpha = Math.max(0, particle.life / particle.maxLife);
      context.save();
      context.globalAlpha = alpha;
      context.fillStyle = particle.color;
      context.shadowColor = particle.color;
      context.shadowBlur = particle.shape === 'diamond' ? 8 : 3;
      if (particle.shape === 'diamond') {
        context.beginPath();
        context.moveTo(particle.x, particle.y - particle.size);
        context.lineTo(particle.x + particle.size, particle.y);
        context.lineTo(particle.x, particle.y + particle.size);
        context.lineTo(particle.x - particle.size, particle.y);
        context.closePath();
        context.fill();
      } else {
        context.fillRect(particle.x, particle.y, particle.size, particle.size);
      }
      context.restore();
    });
  }

  function drawRings() {
    rings.forEach((ring) => {
      const progress = ring.age / ring.duration;
      const radius = 4 + progress * 35;
      context.strokeStyle = `rgba(238, 238, 242, ${(1 - progress) * 0.82})`;
      context.lineWidth = 1.4 - progress * 0.4;
      context.beginPath();
      context.arc(ring.x, ring.y, radius, 0, Math.PI * 2);
      context.stroke();
    });
  }

  function drawFloatingLabels() {
    floatingLabels.forEach((label) => {
      context.save();
      context.globalAlpha = Math.max(0, label.life / label.maxLife);
      context.fillStyle = '#eeeeF2';
      context.shadowColor = 'rgba(255, 255, 255, 0.6)';
      context.shadowBlur = 8;
      context.font = '500 9px "JetBrains Mono", monospace';
      context.textAlign = 'center';
      context.textBaseline = 'bottom';
      context.fillText(label.text, label.x, label.y);
      context.restore();
    });
  }

  function drawStage() {
    context.save();
    if (shakeRemaining > 0) {
      const intensity = shakeRemaining / 0.12;
      const elapsed = 0.12 - shakeRemaining;
      context.translate(Math.sin(elapsed * 105) * 2.5 * intensity, Math.cos(elapsed * 82) * 1.2 * intensity);
    }
    drawBackground();
    drawFinale();
    platforms.forEach(drawPlatform);
    blocks.forEach(drawBlock);
    drawPortal();
    drawRings();
    drawParticles();
    drawFloatingLabels();
    drawPlayer();
    context.restore();
  }

  function animate(timestamp) {
    const dt = Math.min((timestamp - lastTime) / 16.667, 2);
    lastTime = timestamp;
    updateGame(dt);
    drawStage();
    window.requestAnimationFrame(animate);
  }

  function onKeyDown(event) {
    const key = event.key?.toLowerCase();
    const textInputFocused = document.activeElement?.matches('input, textarea') ?? false;
    if (!textInputFocused && (scrollKeys.has(event.code) || scrollKeyNames.has(key))) {
      event.preventDefault();
    }
    if (textInputFocused) return;

    const control = keyboardControls[event.code] || keyboardKeyControls[key];
    if (!control) return;

    if (control === 'jump') {
      if (event.repeat) return;
      const spaceKey = event.code === 'Space' || key === ' ';
      if (spaceKey && (
        event.target === replayButton
        || event.target === enterProjectsButton
        || event.target === soundButton
      )) {
        event.target.click();
      } else {
        jump();
      }
      return;
    }
    pressedKeys.add(control);
  }

  function onKeyUp(event) {
    const key = event.key?.toLowerCase();
    const control = keyboardControls[event.code] || keyboardKeyControls[key];
    if (!control) return;

    pressedKeys.delete(control);
  }

  function replayStage() {
    player.x = 38;
    player.y = groundY - player.height;
    player.vx = 0;
    player.vy = 0;
    player.grounded = true;
    player.facing = 1;
    player.scaleX = 1;
    player.scaleY = 1;
    player.transitionScale = 1;
    platforms.forEach((platform) => { platform.highlightTime = 0; });
    blocks.forEach((block) => {
      block.opened = false;
      block.bounceTime = null;
      block.bounceOffset = 0;
      block.flashTime = null;
    });
    particles.length = 0;
    rings.length = 0;
    floatingLabels.length = 0;
    shakeRemaining = 0;
    finaleElapsed = null;
    nextFinaleBurst = 0;
    portalElapsed = null;
    nextPortalParticle = 0;
    isTransitioning = false;
    transitionElapsed = 0;
    transitionStart = null;
    finaleOverlay.classList.remove('is-visible');
    finaleOverlay.setAttribute('aria-hidden', 'true');
    transitionOverlay.classList.remove('is-visible');
    transitionOverlay.setAttribute('aria-hidden', 'true');
    replayButton.disabled = false;
    enterProjectsButton.disabled = false;
    profileCards.forEach((card) => {
      card.classList.remove('is-hit', 'is-finale');
      card.style.removeProperty('--finale-delay');
    });
    pressedKeys.clear();
    heldControls.clear();
    controls.forEach((button) => button.classList.remove('is-held'));
    updateProfile();
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', () => {
    pressedKeys.clear();
    heldControls.clear();
    controls.forEach((button) => button.classList.remove('is-held'));
  });

  controls.forEach((button) => {
    const control = button.dataset.gameControl;
    const release = (event) => {
      if (event) event.preventDefault();
      if (control !== 'jump') heldControls.delete(control);
      button.classList.remove('is-held');
    };

    button.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      canvas.focus({ preventScroll: true });
      button.classList.add('is-held');
      if (control === 'jump') {
        jump();
      } else {
        heldControls.add(control);
      }
      if (button.setPointerCapture) button.setPointerCapture(event.pointerId);
    });
    button.addEventListener('pointerup', release);
    button.addEventListener('pointercancel', release);
    button.addEventListener('lostpointercapture', release);
    button.addEventListener('contextmenu', (event) => event.preventDefault());
  });

  replayButton.addEventListener('click', replayStage);
  enterProjectsButton.addEventListener('click', startTransition);

  canvas.addEventListener('pointerdown', (event) => {
    if (
      portalElapsed === null
      || isTransitioning
      || blocks.filter((block) => block.opened).length !== 4
    ) return;

    const bounds = canvas.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width) * stageWidth;
    const y = ((event.clientY - bounds.top) / bounds.height) * stageHeight;
    if (
      x >= portal.core.x
      && x <= portal.core.x + portal.core.width
      && y >= portal.core.y
      && y <= portal.core.y + portal.core.height
    ) {
      startTransition();
    }
  });

  if (audioContextConstructor) {
    soundButton.addEventListener('click', async () => {
      if (soundEnabled) {
        soundEnabled = false;
      } else {
        audioContext = audioContext || new audioContextConstructor();
        try {
          if (audioContext.state === 'suspended') await audioContext.resume();
          soundEnabled = true;
          soundButton.removeAttribute('title');
        } catch (error) {
          soundEnabled = false;
          soundButton.title = 'Sound could not be enabled in this browser.';
          console.error('Could not enable profile game sound.', error);
        }
      }
      soundButton.setAttribute('aria-pressed', String(soundEnabled));
      soundButton.textContent = `[ SOUND: ${soundEnabled ? 'ON' : 'OFF'} ]`;
    });
  } else {
    soundButton.disabled = true;
    soundButton.title = 'Web Audio is not available in this browser.';
  }

  updateProfile();
  window.requestAnimationFrame(animate);
}
