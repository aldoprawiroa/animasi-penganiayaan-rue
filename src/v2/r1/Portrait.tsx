import { ink, paper, type Mood, type View } from "../Face";
import { colors } from "../../components/Stickman";
export type Trio = "rui" | "dinda" | "heavy";
export const ease = (x: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
// aperture, inner brow lift, gaze x/y, jaw, lip curvature, head pitch
const face: Record<Mood, number[]> = {
  tenang: [5, 0, 0, 0, 0, 0, 0],
  cemas: [6, 2, -6, 0, 0, -2, -3],
  takut: [10, 4, 5, -1, 3, -6, -8],
  panik: [12, 6, 3, -2, 15, -6, -11],
  mengancam: [5, -5, 0, 0, 0, 0, 3],
  berteriak: [7, -7, 3, 0, 22, -8, -5],
  sedih: [4, 7, -2, 3, 0, -8, 9],
  menangis: [0, 9, 0, 2, 4, -9, 13],
  memohon: [7, 10, 2, -4, 5, -6, -2],
};
export function Portrait({
  role: r,
  v = "quarter",
  m = "tenang",
  t = 1,
  f = 130,
  fx = false,
  acting = false,
}: {
  role: Trio;
  v?: View;
  m?: Mood;
  t?: number;
  f?: number;
  fx?: boolean;
  acting?: boolean;
}) {
  const d = r === "dinda",
    heavy = r === "heavy",
    side = v === "side",
    back = v === "back",
    q = v === "quarter",
    x = side ? 27 : q ? 15 : 0,
    c = colors.dinda;
  const [a, l, gx, gy, jaw, bow, pitch] = face[m].map(
    (n, i) => face.tenang[i] + (n - face.tenang[i]) * t,
  );
  const blink =
    acting && !heavy ? Math.max(0, 1 - Math.abs(f - (d ? 34 : 9)) / 4) : 0;
  const aperture =
    d && acting ? 5 * (1 - ease(f, 20, 79)) * (1 - blink) : a * (1 - blink);
  const gaze = acting
    ? heavy
      ? 4
      : d
        ? -2
        : -5 + 10 * ease(f, 5, 15) - 3 * ease(f, 87, 94) + 3 * ease(f, 99, 105)
    : gx;
  const chin = 52 + jaw * 0.29,
    drop = fx ? ease(f, 98, 134) : 0,
    lip = d && acting ? Math.sin(f * 0.85) * ease(f, 38, 54) * 1.25 : 0;
  const skin = side
    ? `M-43 -29Q14 -68 41 -29L45 -4L54 8L44 11L42 21L45 24L41 29L38 ${chin - 7}L24 ${chin - 2}L-39 28Z`
    : d
      ? `M-39 -16Q-19 -48 21 -38Q${q ? 50 : 41} -31 ${q ? 47 : 39} 8Q36 41 ${x} 50Q-24 47 -37 20Z`
      : `M-52 1Q-56 -50 -6 -52Q50 -56 51 -6L${heavy ? 54 : 48} 20L${heavy ? 37 : 28} ${chin - 4}L${x - 12} ${chin}Q-49 40 -52 1Z`;
  return (
    <g
      stroke={ink}
      strokeWidth={5}
      strokeLinejoin="round"
      strokeLinecap="round"
      fill={paper}
    >
      {d && (
        <>
          <path
            fill={c}
            d={
              back
                ? "M-60 0Q-58 -74 4 -68Q66 -62 59 9L54 45L76 87L24 101L-25 130L-81 86L-63 34Z"
                : side
                  ? "M-65 5Q-65 -64 -6 -66Q42 -67 46 -26L34 37L56 93L-25 102L-96 84L-68 38Z"
                  : "M-61 6Q-65 -67 0 -66Q65 -67 61 5L67 61L77 83L10 111L-80 79L-60 32Z"
            }
          />
          <path
            stroke="none"
            fill="#a54264"
            d={
              back
                ? "M-55 -8Q-49 51 26 57L-20 49L-68 83L-56 39ZM-9 113L44 61L26 96Z"
                : side
                  ? "M-57 25Q-19 62 36 57L-47 88L-84 80ZM-15 94L40 63L32 92Z"
                  : "M-53 5Q-40 59 55 58L-14 95L-69 77Z"
            }
          />
          <path
            fill="none"
            stroke="#692f4c"
            strokeWidth="3"
            d={
              back
                ? "M-48 25Q-21 56 31 51M-55 84Q-26 85 14 66M39 12Q26 33 45 65"
                : side
                  ? "M-40 21Q-10 50 34 52M-59 65L-25 49M-30 89L26 67"
                  : "M-50 40Q-3 79 45 59M-48 68L2 92L53 68"
            }
          />
          <path
            fill="none"
            stroke="#ffdde4"
            strokeWidth="4"
            d="M-54 -8Q-47 -55 -7 -58"
          />
        </>
      )}
      <g
        transform={`rotate(${back ? 0 : acting && d ? pitch * ease(f, 48, 84) : pitch} 0 30)`}
      >
        {!back && (
          <>
            <path d={skin} />
            <path
              stroke="none"
              fill="#c7a69f"
              d={
                side
                  ? "M-26 -12L9 23L36 42L24 46L-23 26Z"
                  : d
                    ? "M-31 -2Q-14 36 30 39L14 46L-15 34Z"
                    : "M-48 -9L-24 16L-6 35L27 43L4 50Q-43 40 -48 -9"
              }
            />
            {heavy && (
              <path
                fill="#927777"
                stroke="none"
                d={
                  side
                    ? "M-16 -10L42 -18L42 1L4 8Z"
                    : "M-48 -14L45 -20L48 1L20 10L-45 2Z"
                }
              />
            )}
          </>
        )}
        {!d && (
          <>
            {back && (
              <path
                fill={ink}
                d="M-49 11Q-63 -50 -4 -53Q58 -57 52 6L37 39L-17 45Z"
              />
            )}
            <path
              fill={ink}
              d={
                heavy
                  ? "M-55 5L-52 -35L-28 -53L14 -55L39 -43L49 -25L17 -32L-20 -23L-30 10L-43 2L-39 29Z"
                  : "M-52 16L-70 -18L-54 -16L-66 -46L-43 -40L-42 -64L-25 -52L6 -69L0 -58L34 -56L58 -30L34 -35L41 -18L-3 -31L-22 -24L-32 8L-40 -2L-43 27Z"
              }
            />
            <path
              fill="#394661"
              stroke="none"
              d={
                heavy
                  ? "M-45 -31L-26 -49L12 -48L-18 -42Z"
                  : "M-53 -38L-30 -34L-34 -50L-17 -43L-2 -56L-7 -44L24 -48L-1 -37L-33 -28Z"
              }
            />
            {(side || back || q) && (
              <path
                fill="#e1bcb1"
                d={
                  back
                    ? "M32 2Q51 -13 43 16L35 23Z"
                    : "M-29 8Q-48 -9 -43 14Q-41 26 -26 24"
                }
              />
            )}
          </>
        )}
        {d && !back && (
          <path
            fill={c}
            d={
              side
                ? "M-37 -39Q-4 -66 39 -33Q7 -24 5 1Q6 40 37 48L9 58L-44 32L-54 -11Z"
                : q
                  ? "M-45 -31Q-24 -56 26 -43Q-16 -34 -19 -4Q-21 31 11 51L-30 34L-47 1Z"
                  : "M-38 -20Q-9 -59 36 -25Q7 -37 -38 -20Z"
            }
          />
        )}
        {!back && (
          <>
            {(side ? [1] : [-1, 1]).map((k) => {
              const ex = side ? 30 : q ? (k === 1 ? 34 : -4) : k * 20;
              const h = aperture * (m === "cemas" && k === 1 ? 0.63 : 1),
                s = m === "cemas" && k === -1 ? 6 : 0;
              const tilt =
                (m === "mengancam" || m === "berteriak"
                  ? 4
                  : m === "memohon"
                    ? -3
                    : 0) * t;
              return (
                <g
                  key={k}
                  transform={`translate(${ex} 3) scale(${q && k === 1 ? 0.69 : side ? 0.85 : 1} 1)`}
                >
                  {h > 1 && (
                    <>
                      <path
                        fill="#fff8ed"
                        strokeWidth="1.7"
                        d={`M-12 2Q-2 ${-2 * h} 12 0Q1 ${h * 1.45} -12 2`}
                      />
                      <ellipse
                        stroke="none"
                        fill={ink}
                        cx={gaze}
                        cy={Math.max(-h * 0.38, Math.min(h * 0.28, gy))}
                        rx={m === "panik" ? 3 : 4}
                        ry={Math.min(6, h * 0.78)}
                      />
                    </>
                  )}
                  <path
                    fill="none"
                    strokeWidth={heavy ? 3.5 : 3.6}
                    d={`M-12 ${1 - k * tilt}Q0 ${-2 * h + 1} 12 ${1 + k * tilt}`}
                  />
                  <path
                    fill={ink}
                    strokeWidth="1.5"
                    transform={`scale(${k} 1)`}
                    d={`M${m === "memohon" ? -16 : -12} ${-12 - l - s}L-6 ${-17 - l - s}L9 ${-16 - s}L15 ${-11 - s}L6 ${-12 - s}Z`}
                  />
                  {(heavy || m === "takut" || m === "panik" || d) && (
                    <path
                      fill="none"
                      stroke="#79595b"
                      strokeWidth="1.7"
                      d={`M-7 ${h * 0.7 + 6}l14 -2`}
                    />
                  )}
                  {fx && m === "menangis" && (
                    <g
                      opacity={ease(f, 80, 97)}
                      stroke="#739aaa"
                      strokeWidth="3"
                      fill="none"
                    >
                      <path d="M-7 4Q0 7 8 3" />
                      <path
                        pathLength="1"
                        strokeDasharray={`${drop * (k === 1 ? 0.55 : 1)} 2`}
                        d={`M${k * 4} 5q${k * 4} 14 ${-k * 5} 32`}
                      />
                    </g>
                  )}
                </g>
              );
            })}
            <g
              transform={`translate(${x} ${28 + lip - jaw * 0.23}) scale(${side ? 0.67 : m === "memohon" ? 0.7 : 1} 1)`}
            >
              <path
                fill={ink}
                strokeWidth="3"
                d={`M-12 1Q-1 ${bow - jaw * 0.37} 12 0L${jaw > 9 ? 9 : 11} ${jaw * 0.68}Q0 ${bow + jaw * 1.12} -11 ${jaw * 0.68}Z`}
              />
              {jaw > 9 && (
                <path
                  fill={paper}
                  stroke="none"
                  d={`M-9 0Q0 ${bow * 0.7} 9 -1L8 2L-8 3Z`}
                />
              )}
              {m === "cemas" && <path strokeWidth="2" d="M-9 5L4 6" />}
            </g>
            {fx && m === "panik" && (
              <path
                stroke="#56869a"
                strokeWidth="2.4"
                fill="none"
                opacity={ease(f, 77, 100)}
                d={`M-26 5q-1 7 4 ${7 + 10 * drop}`}
              />
            )}
          </>
        )}
      </g>
    </g>
  );
}
