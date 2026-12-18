import { colors, type Role } from "../components/Stickman";
export type View = "front" | "quarter" | "side" | "back";
export type Point = [number, number];
export const ink = "#090e19",
  paper = "#fff4df";
// brow slope, eye height, mouth opening, mouth curvature, brow lift
export const emotions = {
  tenang: [0, 8, 0, 1, 0],
  cemas: [-4, 9, 1, -5, 2],
  takut: [-5, 12, 5, -8, 4],
  panik: [-6, 14, 14, -10, 6],
  mengancam: [6, 5, 0, -2, -3],
  berteriak: [6, 9, 20, -6, 1],
  sedih: [-5, 5, 0, -8, 1],
  menangis: [-6, 1, 9, -10, 1],
  memohon: [-6, 10, 5, -8, 4],
};
export type Mood = keyof typeof emotions;
export function Head({
  role: r,
  view,
  mood,
  amount = 1,
  blink = 0,
  gaze = [90, 0],
  time = 0,
}: {
  role: Role;
  view: View;
  mood: Mood;
  amount?: number;
  blink?: number;
  gaze?: Point;
  time?: number;
}) {
  const side = view === "side",
    back = view === "back",
    q = view === "quarter",
    c = colors[r],
    heavy = r === "heavy",
    d = r === "dinda",
    helmet = r === "ojol";
  const [slope, eye, open, curve, lift] = emotions[mood].map(
    (n, i) => emotions.tenang[i] + amount * (n - emotions.tenang[i]),
  );
  const x = side ? 29 : q ? 13 : 0,
    y = side ? 5 : 3,
    h = Math.max(0, eye * (1 - blink)),
    w = side ? 8 : 14;
  const hair: Partial<Record<Role, string>> = {
    rui: "M-52 10L-63 -26L-51 -25L-57 -45L-37 -40Q-9 -70 30 -53L57 -22L30 -29L38 -17L-17 -31L-30 -17L-34 4L-43 -5Z",
    heavy: "M-51 3L-54 -26L-36 -46Q7 -70 42 -40L53 -21Q13 -36 -31 -21L-38 6Z",
    cop: "M-51 6L-53 -35L-15 -57L34 -48L55 -25L21 -32L26 -24L-31 -28L-41 8Z",
    known: "M-52 6L-50 -26Q-22 -55 1 -48L-27 -26L-39 6Z",
    local: "M-52 -9Q-48 -58 1 -54L30 -42L54 -21L17 -34L-22 -29L-39 -3Z",
  };
  return (
    <g
      stroke={ink}
      strokeWidth={6}
      strokeLinejoin="round"
      strokeLinecap="round"
      fill={paper}
    >
      {d && (
        <path
          fill={c}
          d="M-64 3Q-67 -68 -3 -69Q62 -69 64 2L71 76L8 106L-78 76Z"
        />
      )}
      <path
        d={
          side
            ? "M-49 0A50 51 0 1 1 48 0L57 10L49 14Q42 55 5 52Q-49 49 -49 0Z"
            : "M-52 0A52 52 0 1 1 52 0Q52 49 2 54Q-52 50 -52 0Z"
        }
      />
      <path
        fill="#c9acaa"
        stroke="none"
        d="M-49 -4Q-29 48 36 35Q-4 68 -37 32Q-49 18 -49 -4"
      />
      {heavy && !back && (
        <path
          stroke="none"
          fill="#a98d8e"
          d="M-49 -8Q0 18 49 -10L38 -29L0 -39L-40 -26Z"
        />
      )}
      {back && !d && (
        <>
          <circle r="50" fill={ink} />
          <path
            fill={paper}
            d="M33 -17Q56 -8 49 7L55 13L46 16Q42 39 18 46L12 8Z"
          />
        </>
      )}
      {hair[r] && (
        <>
          <path d={hair[r]} fill={ink} />
          <path
            stroke="none"
            fill="#334057"
            d="M-42 -30Q-22 -54 14 -46L-13 -42L-6 -39Z"
          />
        </>
      )}
      {(r === "abil" || r === "friend") && (
        <g transform={r === "friend" ? "scale(1.16)" : "scale(1)"}>
          {Array.from({ length: 9 }, (_, i) => (
            <circle
              key={i}
              fill={ink}
              cx={-44 * Math.cos(i * 0.38)}
              cy={-11 - 37 * Math.sin(i * 0.38)}
              r={15 + (i % 3) * 2}
            />
          ))}
          <path
            stroke="#303d55"
            fill="none"
            d="M-44 -29q3 -11 15 -7q2 -15 17 -10q6 -11 19 -4"
          />
        </g>
      )}
      {helmet && (
        <>
          <path
            fill={c}
            d="M-43 42Q-81 -38 -19 -63Q34 -79 60 -20L-21 -21L-24 35Z"
          />
          <path stroke={paper} fill="none" d="M-49 -25Q-38 -56 7 -53" />
          <circle fill="#38526a" cx="-39" cy="3" r="11" />
        </>
      )}
      {d && (
        <>
          <path
            fill="#b7567a"
            stroke="none"
            d="M-68 72L-49 -3Q-43 50 49 56L4 95Z"
          />
          <path
            fill="none"
            stroke="#ffe1e6"
            strokeWidth="4"
            d="M-57 -11Q-45 -59 -9 -59M-43 45L6 84L50 64"
          />
        </>
      )}
      {back ? (
        <path
          fill={d || helmet ? c : ink}
          d="M-48 -12Q-42 -53 0 -51Q38 -47 24 32L10 48L-38 29Z"
        />
      ) : (
        <>
          {(side ? [1] : [-1, 1]).map((k) => {
            const a = side ? 29 : x + k * (q ? 18 : 21),
              b = q && k === 1 ? 0.78 : 1;
            const dx = gaze[0] - a,
              dy = gaze[1] - y,
              len = Math.max(1, Math.hypot(dx, dy));
            return (
              <g key={k} transform={`translate(${a} ${y}) scale(${b} 1)`}>
                {h > 1.5 && (
                  <g transform={`scale(1 ${h / 10})`}>
                    <ellipse rx="11" ry="10" strokeWidth="2" fill="#fffcf1" />
                    <g
                      transform={`translate(${(dx / len) * 5} ${(dy / len) * 4})`}
                    >
                      <ellipse rx="5" ry="7" stroke="none" fill={ink} />
                      <circle
                        cx="-1"
                        cy="-3"
                        r="1.6"
                        stroke="none"
                        fill="white"
                      />
                    </g>
                  </g>
                )}
                <path
                  d={`M-11 0Q0 ${-2 * h} 11 0`}
                  fill="none"
                  strokeWidth="4"
                />
                <path
                  transform={`translate(0 ${-14 - lift}) rotate(${-k * slope * 3})`}
                  fill={ink}
                  strokeWidth="2"
                  d={
                    heavy
                      ? "M-14 3L-10 -5L16 -3L11 3Z"
                      : "M-13 2Q-9 -6 14 -2L9 2Z"
                  }
                />
                {mood === "menangis" && (
                  <path
                    opacity={amount}
                    stroke="#43c5ef"
                    strokeWidth="5"
                    fill="none"
                    d={`M${k * 6} 5l${k * 2} 12v${amount * 15 + 3 * Math.sin(time * 0.18 + k)}`}
                  />
                )}
              </g>
            );
          })}
          {r === "known" && (
            <path
              fill={ink}
              strokeWidth="2"
              transform={side ? "translate(-6 -2)" : undefined}
              d={`M${x - 18} 25q15 -16 33 -2l-2 6l-14 -5l-17 6Z`}
            />
          )}
          <g
            transform={`translate(${side && r === "known" ? 21 : x} ${(r === "known" ? 35 : 29) - open * 0.22}) scale(1 ${side && r === "known" ? 0.72 : 1})`}
            strokeWidth="4"
          >
            <path
              fill={ink}
              d={`M${-w} 0Q0 ${curve - open * 0.34} ${w} 0 Q${w} ${open * 0.9 + curve * 0.5} 0 ${open * 0.9 + curve * 0.5} Q${-w} ${open * 0.9 + curve * 0.5} ${-w} 0Z`}
            />
            {open > 10 && (
              <path
                fill="#fc6965"
                stroke="none"
                d={`M-6 5Q0 2 6 5Q0 ${open - 6} -6 5`}
              />
            )}
          </g>
          {mood === "panik" && (
            <path
              transform={`translate(-35 ${6 + amount * 9})`}
              opacity={amount}
              strokeWidth="3"
              fill="#76e3ff"
              d="M0 -7Q-14 13 0 14Q13 12 0 -7"
            />
          )}
        </>
      )}
    </g>
  );
}
