import { useCurrentFrame } from "remotion";
export const colors = {
  rui: "#369dff",
  dinda: "#ff9fbd",
  abil: "#c2eb59",
  friend: "#ff9239",
  heavy: "#494351",
  cop: "#374862",
  known: "#afbccc",
  local: "#898f98",
  ojol: "#14c779",
};
export type Role = keyof typeof colors;
type Pose =
  | "ride"
  | "passenger"
  | "run"
  | "hands"
  | "crouch"
  | "down"
  | "aim"
  | "hug"
  | "cry"
  | "point"
  | "wave"
  | "stop"
  | "ask"
  | "kick"
  | "punch"
  | "stomp"
  | "grab"
  | "pocket"
  | "stand";
const ink = "#080e19",
  paper = "#fff4dd";
export function Stickman({
  role: r,
  x = 0,
  y = 0,
  pose: p = "stand",
  flip = false,
  panic = false,
  target,
  nod = 0,
  tears = false,
  action = 0,
  tilt = 0,
  scale = 1,
}: {
  role: Role;
  x?: number;
  y?: number;
  pose?: Pose;
  flip?: boolean;
  panic?: boolean;
  target?: [number, number];
  nod?: number;
  tears?: boolean;
  action?: number;
  tilt?: number;
  scale?: number;
}) {
  const f = useCurrentFrame(),
    c = colors[r],
    fat = r === "heavy",
    scarf = r === "dinda",
    ride = p === "ride" || p === "passenger",
    run = p === "run",
    cry = p === "cry",
    scared = panic || tears || cry || p === "hands",
    w = Math.sin(f * 0.29);
  const h =
    scale *
    {
      friend: 1.17,
      rui: 1.06,
      dinda: 0.95,
      abil: 0.91,
      heavy: 1.04,
      cop: 1.08,
      known: 1.08,
      ojol: 1,
      local: 0.98,
    }[r];
  function limb(k: number, arm: boolean) {
    const a = run ? w * k * 72 : 29 * k;
    const poses: Record<Pose, number[]> = {
      ride: [78, -74, 175, -93],
      passenger: [48, -52, 132, -69],
      aim: [93, -108 + k * 6, 180, -116 + k * 5],
      point: [93, -116, 198, -135],
      hands: [
        85 * k,
        -145,
        114 * k + 4 * Math.sin(f * 0.9),
        -232 + 5 * Math.cos(f * 1.1 + k),
      ],
      wave: [66 * k, -146, k * 95 + 35 * w, -243],
      stop: [70, -148, 104, -211],
      ask: [89, -40, 169, -64],
      pocket: [69, -42, -8, 4],
      grab: target
        ? [target[0] * 0.52, (target[1] - 62) * 0.5, ...target]
        : [90, -128, 168, -190],
      kick: [50 * k, -80, 70 * k, -140],
      stomp: [70 * k, -75, 110 * k, -130],
      punch: [69, -84 - action * 41, 90 + action * 122, -80 - action * 84],
      cry: [68 * k, -107, 30 * k, -167],
      hug: [81, -65, 147, -82 + k * 32],
      stand: [k * 49, -51, k * 55, 25],
      crouch: [59 * k, -48, 88 * k, 13],
      down: [49 * k, -56, 90 * k, -21],
      run: [k * w * 86, -61, k * w * 115 + 47, -100],
    };
    const [u, v, X, Y] = arm
      ? poses[p]
      : k === 1 && p === "kick"
        ? [55, 87 - 130 * action, 42 + 172 * action, 174 - 206 * action]
        : k === 1 && p === "stomp"
          ? [72, 72 - 83 * action, 102, 174 - 124 * action]
          : ride
            ? [87 + k * 10, 31, 62 + k * 30, 136]
            : p === "crouch"
              ? [78 * k, 10, 48 * k, 87]
              : [
                  a * 0.55 + 15,
                  84,
                  a * 1.52,
                  174 - (run ? Math.max(0, -a) : 0),
                ];
    const upper =
        "M" + (arm ? [k * (fat ? 48 : 18), -107] : [k * 9, 0]) + "L" + [u, v],
      d = upper + " " + [X, Y];
    return (
      <g>
        <path d={d} strokeWidth={arm ? 27 : 32} />
        <path
          d={d}
          stroke={k > 0 ? "#34415a" : "#202b40"}
          strokeWidth={arm ? 12 : 18}
        />
        {arm ? (
          <>
            <path d={upper} stroke={k > 0 ? c : "#26324a"} strokeWidth={18} />
            <circle cx={X} cy={Y} r={13} fill={paper} strokeWidth={7} />
          </>
        ) : (
          <path d={"M" + [X, Y] + "l25 1"} strokeWidth={26} />
        )}
      </g>
    );
  }
  return (
    <g
      transform={`translate(${x} ${y - (run ? 12 * Math.abs(w) : 0)}) scale(${flip ? -h : h} ${h}) rotate(${tilt}) rotate(${p === "down" ? 86 : ride ? 8 : run ? 16 : 0})`}
      fill="none"
      stroke={ink}
      strokeWidth="9"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {limb(-1, false)}
      {limb(1, false)}
      {limb(-1, true)}
      {fat ? (
        <ellipse cy="-58" rx="87" ry="90" fill={c} />
      ) : (
        <path d="M-32 -120 Q0 -141 32 -120 L26 -4 Q0 9 -28 -4Z" fill={c} />
      )}
      <path
        d="M-19 -107 L-17 -16"
        stroke="#081730"
        strokeOpacity=".29"
        strokeWidth="15"
      />
      {scarf && (
        <path
          d={`M-45 -196 Q-76 -114 -157 ${-116 + w * 13} L-114 -88 L-138 -67 Q-65 -68 0 -130Z`}
          fill={c}
        />
      )}
      <g
        transform={`translate(0 ${-193 + 2 * Math.sin(f * 0.09)}) rotate(${nod}) rotate(${scared ? -9 : 0})`}
      >
        {scarf && (
          <path
            d="M-76 -4 Q-78 -79 -5 -80 Q66 -83 70 -7 L77 98 Q0 149 -94 93Z"
            fill={c}
          />
        )}
        <circle r="61" fill={paper} />
        <path
          d="M-55 -9 Q-26 47 45 31 Q-45 99 -55 -9"
          stroke="none"
          fill="#d2bcb3"
        />
        {r === "rui" && (
          <path
            fill={ink}
            d="M-63 7 L-72 -53 L-54 -48 Q-15 -85 51 -58 L72 -25 L25 -37 L33 -20 L-29 -33 L-45 5Z"
          />
        )}
        {(r === "abil" || r === "friend") && (
          <g transform={r === "friend" ? "scale(1.28)" : "scale(1)"}>
            {Array.from({ length: 10 }, (_, i) => (
              <circle
                key={i}
                cx={-56 * Math.cos(i * 0.34)}
                cy={-13 - 46 * Math.sin(i * 0.34)}
                r={19 + (i % 2) * 4}
                fill={ink}
              />
            ))}
          </g>
        )}
        {r === "ojol" && (
          <path
            d="M-57 38 Q-107 -62 -10 -78 Q57 -83 74 -23 H-25 L-30 32Z"
            fill={c}
          />
        )}
        {(fat || r === "cop") && (
          <path
            d="M-62 -11 L-39 -54 Q10 -82 52 -43 L62 -26 Q5 -49 -62 -11"
            fill={ink}
          />
        )}
        {[-1, 1].map((k) => (
          <g key={k} transform={`translate(${16 + k * 23} 0)`}>
            <path
              d={`M-11 ${-16 + (scared ? -1 : 1) * k * (ride && !scared && r !== "cop" && !fat ? 1 : 6)} l21 ${(scared ? 1 : -1) * k * (ride && !scared && r !== "cop" && !fat ? 2 : 12)}`}
              strokeWidth="7"
            />
            <ellipse rx="5" ry={scared ? 10 : 6} fill={ink} strokeWidth="2" />
            {(cry || tears) && (
              <path d={`M0 11v${26 + (f % 20) * 2}`} stroke="#63dafa" />
            )}
          </g>
        ))}
        <path
          d={scared ? "M6 36Q20 9 35 34Z" : "M8 29l22 -1"}
          fill={ink}
          strokeWidth="6"
        />
        {r === "known" && <path d="M1 19q17 -10 35 0" />}
        {panic && (
          <path
            d="M-39 0q-23 36 1 36Q-21 36 -39 0"
            transform={`translate(0 ${f % 19})`}
            fill="#75eaff"
            strokeWidth="4"
          />
        )}
      </g>
      {limb(1, true)}
      {p === "stop" && (
        <path
          d="M102 -202l-24 -24M98 -223l-7 -26M106 -222v-32M114 -221l9 -26"
          stroke={paper}
          strokeWidth="9"
        />
      )}
      {p === "aim" && (
        <g transform="translate(172 -123)">
          <path
            fill="#607185"
            d="M-9 -38H112V-4H40Q37 20 14 18L10 41H-16L-4 -4Z"
          />
          <path stroke="#e7edf2" strokeWidth="6" d="M1 -29H102" />
          <path d="M89 -38v30" />
        </g>
      )}
      {p === "point" && <path d="M200 -135l33 -5" strokeWidth="13" />}
    </g>
  );
}
