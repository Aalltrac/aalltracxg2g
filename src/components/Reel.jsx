import { useMemo } from "react";
import { motion } from "framer-motion";

const ITEM_H = 112;

export const Reel = ({
  pool,
  targetIndex,
  delay = 0,
  duration = 3.4,
  renderItem,
  testId,
}) => {
  const { strip, landing } = useMemo(() => {
    const reps = 8;
    let s = [];
    for (let i = 0; i < reps; i++) s = s.concat(pool);
    const segStart = s.length;
    // Append two more full pools: the target sits in the first appended pool,
    // leaving a full pool below it as a buffer so the reel never stops on a
    // blank area and the result stays centered in the window.
    s = s.concat(pool).concat(pool);
    return { strip: s, landing: segStart + targetIndex };
  }, [pool, targetIndex]);

  return (
    <div className="reel-window" style={{ height: ITEM_H }} data-testid={testId}>
      <motion.div
        className="reel-strip"
        initial={{ y: 0 }}
        animate={{ y: -(landing * ITEM_H) }}
        transition={{ duration, delay, ease: [0.1, 0.65, 0.18, 1] }}
      >
        {strip.map((val, i) => (
          <div key={i} className="reel-item" style={{ height: ITEM_H }}>
            {renderItem ? renderItem(val) : val}
          </div>
        ))}
      </motion.div>
      <div className="reel-fade reel-fade-top" />
      <div className="reel-fade reel-fade-bottom" />
      <div className="reel-line" />
    </div>
  );
};
