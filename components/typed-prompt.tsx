import { reducedMotion } from "@/lib/ascii";
import { useEffect, useState } from "react";

const TYPE_MS = 55;
const DELETE_MS = 25;
const HOLD_MS = 2400;

// A shell prompt that types out each phrase in turn. The first phrase is
// prerendered, so the line is never empty. Like a real terminal, the cursor
// stays solid while typing and only blinks while idle.
export function TypedPrompt({ phrases }: { phrases: readonly string[] }) {
  const [text, setText] = useState(phrases[0]);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    if (reducedMotion() || phrases.length < 2) return;
    let index = 0;
    let length = phrases[0].length;
    let deleting = true;
    let timer: ReturnType<typeof setTimeout>;

    const tick = () => {
      if (deleting) {
        length--;
        if (length === 0) {
          deleting = false;
          index = (index + 1) % phrases.length;
        }
      } else {
        length++;
        if (length === phrases[index].length) deleting = true;
      }
      const holding = deleting && length === phrases[index].length;
      setText(phrases[index].slice(0, length));
      setTyping(!holding);
      timer = setTimeout(
        tick,
        holding ? HOLD_MS : deleting ? DELETE_MS : TYPE_MS + Math.random() * 60
      );
    };
    timer = setTimeout(tick, HOLD_MS);
    return () => clearTimeout(timer);
  }, [phrases]);

  const longest = phrases.reduce((a, b) => (b.length > a.length ? b : a), "");
  const cursor =
    "ml-0.5 inline-block h-[1.15em] w-[0.55em] translate-y-[0.2em]";

  // A phrase too long for the line wraps. The longest phrase sits invisibly
  // in the same cell, so the prompt keeps its height while phrases change
  // and the buttons below never move.
  return (
    <p
      aria-hidden
      className="grid font-mono text-sm [overflow-wrap:anywhere] min-[360px]:text-base sm:text-lg"
    >
      <span className="invisible col-start-1 row-start-1">
        $ {longest}
        <span className={cursor} />
      </span>
      <span className="col-start-1 row-start-1">
        <span className="text-faint">$</span> {text}
        <span
          className={`${cursor} bg-foreground ${typing ? "" : "animate-blink motion-reduce:animate-none"}`}
        />
      </span>
    </p>
  );
}
