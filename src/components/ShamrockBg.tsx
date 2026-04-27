import { motion } from "framer-motion";

const shamrocks = Array.from({ length: 15 }, (_, i) => ({
  left: `${5 + (i * 6.5) % 90}%`,
  delay: (i * 1.3) % 8,
  size: 16 + (i % 4) * 6,
  duration: 7 + (i % 5) * 2,
}));

const PinkShamrock = ({ size }: { size: number }) => (
  <span
    style={{
      fontSize: size,
      filter: "grayscale(100%) sepia(100%) hue-rotate(280deg) saturate(6) brightness(1.1)",
    }}
  >
    ☘️
  </span>
);

export default function ShamrockBg() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {shamrocks.map((s, i) => (
        <motion.div
          key={i}
          className="absolute select-none"
          style={{ left: s.left }}
          initial={{ top: "-8%" }}
          animate={{
            top: ["-8%", "108%"],
            x: [0, 40, -40, 20, 0],
            rotate: [0, 25, -25, 15, 0],
            opacity: [0, 0.6, 0.6, 0.6, 0],
          }}
          transition={{
            duration: s.duration,
            delay: s.delay,
            repeat: Infinity,
            ease: "linear",
          }}
        >
          <PinkShamrock size={s.size} />
        </motion.div>
      ))}
    </div>
  );
}
