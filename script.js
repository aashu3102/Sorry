const bgMusic = document.getElementById("bg-music");
const musicToggle = document.getElementById("music-toggle");
const musicLabel = document.getElementById("music-label");
const musicIcon = document.getElementById("music-icon");

const coverScreen = document.getElementById("cover-screen");
const letterScreen = document.getElementById("letter-screen");
const closingScreen = document.getElementById("closing-screen");

const openCard = document.getElementById("open-card");
const cardsViewport = document.getElementById("cards-viewport");
const cards = document.querySelectorAll(".note-card");
const dots = document.querySelectorAll(".dot");
const stepCounter = document.getElementById("step-counter");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const rereadBtn = document.getElementById("reread-btn");

let currentIndex = 0;
const totalCards = cards.length;
let fadeInterval = null;

// Smooth audio fade-in on user tap
function playMusicWithFade(targetVolume = 0.65, durationMs = 2200) {
  if (fadeInterval) clearInterval(fadeInterval);
  bgMusic.volume = 0;

  const playPromise = bgMusic.play();
  if (playPromise !== undefined) {
    playPromise
      .then(() => {
        musicToggle.classList.remove("hidden");
        updateMusicUI(true);

        const stepTime = 60;
        const stepVolume = targetVolume / (durationMs / stepTime);

        fadeInterval = setInterval(() => {
          if (bgMusic.volume + stepVolume >= targetVolume) {
            bgMusic.volume = targetVolume;
            clearInterval(fadeInterval);
          } else {
            bgMusic.volume += stepVolume;
          }
        }, stepTime);
      })
      .catch(() => {
        // Fallback if audio file is missing or blocked
        musicToggle.classList.remove("hidden");
        updateMusicUI(false);
      });
  }
}

function updateMusicUI(isPlaying) {
  musicLabel.textContent = isPlaying ? "Playing" : "Paused";
  musicIcon.textContent = isPlaying ? "♪" : "✕";
}

function showScreen(target) {
  [coverScreen, letterScreen, closingScreen].forEach((screen) => {
    screen.classList.remove("active");
  });
  target.classList.add("active");
}

function renderCard(index) {
  currentIndex = index;

  cards.forEach((card, i) => {
    card.classList.toggle("active", i === index);
  });

  dots.forEach((dot, i) => {
    dot.classList.toggle("active", i === index);
  });

  stepCounter.textContent = `0${index + 1} / 0${totalCards}`;
  prevBtn.disabled = index === 0;
  nextBtn.textContent = index === totalCards - 1 ? "Finish" : "Next";

  // Scroll back to top of the card smoothly
  cardsViewport.scrollTo({ top: 0, behavior: "smooth" });
}

// Open the letter card -> start song & show Paragraph 1
function openLetter() {
  playMusicWithFade();
  showScreen(letterScreen);
  renderCard(0);
}

openCard.addEventListener("click", openLetter);
openCard.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    openLetter();
  }
});

// Next / Back navigation
nextBtn.addEventListener("click", () => {
  if (currentIndex < totalCards - 1) {
    renderCard(currentIndex + 1);
  } else {
    showScreen(closingScreen);
  }
});

prevBtn.addEventListener("click", () => {
  if (currentIndex > 0) {
    renderCard(currentIndex - 1);
  }
});

// Direct jump via progress dots
dots.forEach((dot) => {
  dot.addEventListener("click", () => {
    const target = Number(dot.dataset.index);
    renderCard(target);
  });
});

// Re-read button on closing screen
rereadBtn.addEventListener("click", () => {
  showScreen(letterScreen);
  renderCard(0);
});

// Floating play/pause toggle
musicToggle.addEventListener("click", () => {
  if (bgMusic.paused) {
    bgMusic.play();
    updateMusicUI(true);
  } else {
    bgMusic.pause();
    updateMusicUI(false);
  }
});
