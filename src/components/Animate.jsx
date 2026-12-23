import React from "react";

const Animate = () => {
  const dots = Array.from({ length: 45 }, (_, i) => ({
    left: `${(i * 37) % 100}%`,
    top: `${(i * 61 + 13) % 100}%`,
    duration: `${6 + (i % 7) * 1.5}s`,
    delay: `${-((i % 9) * 0.8)}s`,
  }));

  return (
    <div className="ambient-background">
      <div className="ambient-orb orb-one" />
      <div className="ambient-orb orb-two" />
      <div className="ambient-orb orb-three" />

      <div className="ambient-dots">
        {dots.map((dot, i) => (
          <span
            key={i}
            className="ambient-dot"
            style={{
              left: dot.left,
              top: dot.top,
              animationDuration: dot.duration,
              animationDelay: dot.delay,
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default Animate;