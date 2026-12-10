import React, { useId } from "react";

export type ArtType = "city" | "villa" | "retail" | "office" | "home";

const rng = (n: number): number => ((n * 37 + 17) % 100) / 100;

export const CityArt: React.FC<{ type?: ArtType }> = ({ type = "city" }) => {
  const uid = useId().replace(/:/g, "");
  const gradId = `sky-${type}-${uid}`;
  const bg = type === "villa" ? "#f4e8d6" : "#e9edf0";

  const renderBuildings = () => {
    if (type === "villa") {
      return (
        <>
          <rect x="0" y="250" width="600" height="110" fill="#b7c7a9" />
          <path d="M72 178 L300 70 L525 178 V306 H72Z" fill="#faf7ed" />
          <path d="M52 185 L300 60 L548 185" fill="none" stroke="#9b6a31" strokeWidth="16" />
          <rect x="120" y="188" width="100" height="85" fill="#7190a0" />
          <rect x="360" y="188" width="100" height="85" fill="#7190a0" />
          <rect x="264" y="190" width="72" height="116" fill="#9b6a31" />
          <path d="M260 306 L340 306 L400 360 H200Z" fill="#eee0c8" />
        </>
      );
    }

    if (type === "retail") {
      return (
        <>
          <rect x="42" y="92" width="516" height="225" rx="4" fill="#e0d5bf" />
          <rect x="58" y="120" width="484" height="55" fill="#102747" />
          {[0, 1, 2, 3, 4].map((i) => (
            <React.Fragment key={i}>
              <rect x={64 + i * 96} y="183" width="86" height="105" fill="#7192a4" />
              <rect x={64 + i * 96} y="172" width="86" height="12" fill="#c69b43" />
            </React.Fragment>
          ))}
        </>
      );
    }

    const count = type === "city" ? 9 : type === "home" ? 4 : 5;
    const palette = ["#889ba6", "#b1bfc2", "#657f92", "#d2c7b1"];
    return Array.from({ length: count }, (_, i) => {
      const w = 540 / count - 5;
      const x = 25 + i * (540 / count);
      const h =
        type === "city"
          ? 125 + rng(i + 3) * 155
          : 180 + rng(i + 4) * 85;
      const y = 310 - h;
      const fill = palette[i % 4];
      const rows = Math.max(0, Math.floor(h / 18) - 1);
      const cols = Math.max(0, Math.floor(w / 15) - 1);

      return (
        <React.Fragment key={i}>
          <rect x={x} y={y} width={w} height={h} fill={fill} />
          <rect x={x + w * 0.72} y={y} width={w * 0.28} height={h} fill="#24405b" opacity=".22" />
          {Array.from({ length: rows }, (_, j) =>
            Array.from({ length: cols }, (_, k) => (
              <rect
                key={`${j}-${k}`}
                x={x + 7 + k * 15}
                y={y + 9 + j * 18}
                width="9"
                height="12"
                fill={(j + k + i) % 4 === 0 ? "#f7d798" : "#f3f7f6"}
                opacity=".83"
              />
            ))
          )}
        </React.Fragment>
      );
    });
  };

  return (
    <svg
      className="art"
      viewBox="0 0 600 360"
      preserveAspectRatio="xMidYMid slice"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Illustrative architectural drawing"
    >
      <defs>
        <linearGradient id={gradId} x2="0" y2="1">
          <stop stopColor={bg} />
          <stop offset="1" stopColor="#fff5d9" />
        </linearGradient>
      </defs>
      <rect width="600" height="360" fill={`url(#${gradId})`} />
      <circle cx="490" cy="65" r="35" fill="#e7b956" opacity=".7" />
      <path d="M0 307 H600 V360 H0Z" fill="#b9c4bd" />
      {renderBuildings()}
      <path d="M0 315 H600" stroke="#fff" strokeWidth="3" />
      <path d="M0 345 H600" stroke="#e5e2db" strokeWidth="12" />
      {[14, 85, 515, 581].map((x) => (
        <React.Fragment key={x}>
          <path d={`M${x} 317 v-30`} stroke="#756d55" strokeWidth="4" />
          <circle cx={x} cy="281" r="15" fill="#79937b" />
        </React.Fragment>
      ))}
    </svg>
  );
};
