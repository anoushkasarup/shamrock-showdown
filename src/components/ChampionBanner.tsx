import { BracketOption } from "@/lib/tournament";
import { motion } from "framer-motion";

export default function ChampionBanner({ champion }: { champion: BracketOption }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", duration: 0.8 }}
      className="text-center py-8 mb-8"
    >
      <motion.div
        animate={{ rotate: [0, -5, 5, -5, 0] }}
        transition={{ duration: 0.6, delay: 0.5 }}
        className="text-6xl mb-4"
      >
        🏆
      </motion.div>
      <h2 className="font-display text-4xl md:text-5xl text-primary mb-2">
        CHAMPION
      </h2>
      <p className="font-display text-2xl md:text-3xl text-foreground">
        {champion.name}
      </p>
      <p className="text-muted-foreground mt-2">☘️ Sláinte! ☘️</p>
    </motion.div>
  );
}
