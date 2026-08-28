import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function initAnimeText() {
  const animeTextParagraphs = document.querySelectorAll(".anime-text p");
  if (!animeTextParagraphs.length) return;

  const wordHighlightBgColor = "191, 188, 180";

  const phraseKeywords = ["venture capital"];

  const keywords = [
    "startups",
    "building",
    "founders",
    "investment",
  ];

  const normalizeToken = (text) =>
    text.toLowerCase().replace(/[.,!?;:"]/g, "");

  const tokenizeParagraph = (text) => {
    const tokens = [];
    let remaining = text.trim();

    while (remaining.length) {
      let matchedPhrase = false;

      for (const phrase of [...phraseKeywords].sort(
        (a, b) => b.length - a.length
      )) {
        if (remaining.toLowerCase().startsWith(phrase.toLowerCase())) {
          const afterPhrase = remaining.slice(phrase.length);
          const punctMatch = afterPhrase.match(/^([.,!?;:"])/);
          const punct = punctMatch ? punctMatch[1] : "";

          tokens.push({
            text: `${phrase}${punct}`,
            className: phrase.replace(/\s+/g, "-"),
            isKeyword: true,
          });

          remaining = afterPhrase.slice(punct.length).trimStart();
          matchedPhrase = true;
          break;
        }
      }

      if (matchedPhrase) continue;

      const wordMatch = remaining.match(/^(\S+)/);
      if (!wordMatch) break;

      tokens.push({ text: wordMatch[1], isKeyword: false });
      remaining = remaining.slice(wordMatch[1].length).trimStart();
    }

    return tokens;
  };

  animeTextParagraphs.forEach((paragraph) => {
    const tokens = tokenizeParagraph(paragraph.textContent);
    paragraph.innerHTML = "";

    tokens.forEach((token) => {
      if (!token.text.trim()) return;

      const wordContainer = document.createElement("div");
      wordContainer.className = "word";

      const wordText = document.createElement("span");
      wordText.textContent = token.text;

      const normalizedWord = normalizeToken(token.text);
      const keywordClass = token.className || normalizedWord;

      if (token.isKeyword || keywords.includes(normalizedWord)) {
        wordContainer.classList.add("keyword-wrapper");
        wordText.classList.add("keyword", keywordClass);
      }

      wordContainer.appendChild(wordText);
      paragraph.appendChild(wordContainer);
    });
  });

  const animeTextContainers = document.querySelectorAll(".anime-text-container");

  animeTextContainers.forEach((container) => {
    ScrollTrigger.create({
      trigger: container,
      pin: container,
      start: "top top",
      end: `+=${window.innerHeight * 4}`,
      pinSpacing: true,
      onUpdate: (self) => {
        const progress = self.progress;
        const words = Array.from(container.querySelectorAll(".anime-text .word"));
        const totalWords = words.length;

        words.forEach((word, index) => {
          const wordText = word.querySelector("span");

          if (progress <= 0.7) {
            const progressTarget = 0.7;
            const revealProgress = Math.min(1, progress / progressTarget);

            const overlapWords = 15;
            const totalAnimationLength = 1 + overlapWords / totalWords;

            const wordStart = index / totalWords;
            const wordEnd = wordStart + overlapWords / totalWords;

            const timelineScale =
              1 /
              Math.min(
                totalAnimationLength,
                1 + (totalWords - 1) / totalWords + overlapWords / totalWords
              );

            const adjustedStart = wordStart * timelineScale;
            const adjustedEnd = wordEnd * timelineScale;
            const duration = adjustedEnd - adjustedStart;

            const wordProgress =
              revealProgress <= adjustedStart
                ? 0
                : revealProgress >= adjustedEnd
                  ? 1
                  : (revealProgress - adjustedStart) / duration;

            word.style.opacity = wordProgress;

            const backgroundFadeStart =
              wordProgress >= 0.9 ? (wordProgress - 0.9) / 0.1 : 0;
            const backgroundOpacity = Math.max(0, 1 - backgroundFadeStart);
            word.style.backgroundColor = `rgba(${wordHighlightBgColor}, ${backgroundOpacity})`;

            const textRevealThreshold = 0.9;
            const textRevealProgress =
              wordProgress >= textRevealThreshold
                ? (wordProgress - textRevealThreshold) /
                  (1 - textRevealThreshold)
                : 0;
            wordText.style.opacity = Math.pow(textRevealProgress, 0.5);
          } else {
            const reverseProgress = (progress - 0.7) / 0.3;
            word.style.opacity = 1;
            const targetTextOpacity = 1;

            const reverseOverlapWords = 5;
            const reverseWordStart = index / totalWords;
            const reverseWordEnd =
              reverseWordStart + reverseOverlapWords / totalWords;

            const reverseTimelineScale =
              1 /
              Math.max(
                1,
                (totalWords - 1) / totalWords + reverseOverlapWords / totalWords
              );

            const reverseAdjustedStart =
              reverseWordStart * reverseTimelineScale;
            const reverseAdjustedEnd = reverseWordEnd * reverseTimelineScale;
            const reverseDuration = reverseAdjustedEnd - reverseAdjustedStart;

            const reverseWordProgress =
              reverseProgress <= reverseAdjustedStart
                ? 0
                : reverseProgress >= reverseAdjustedEnd
                  ? 1
                  : (reverseProgress - reverseAdjustedStart) / reverseDuration;

            if (reverseWordProgress > 0) {
              wordText.style.opacity =
                targetTextOpacity * (1 - reverseWordProgress);
              word.style.backgroundColor = `rgba(${wordHighlightBgColor}, ${reverseWordProgress})`;
            } else {
              wordText.style.opacity = targetTextOpacity;
              word.style.backgroundColor = `rgba(${wordHighlightBgColor}, 0)`;
            }
          }
        });
      },
    });
  });
}
