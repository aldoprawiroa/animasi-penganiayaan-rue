import type { ReactNode } from "react";
import { LightDefs, Pool, Sweep } from "./light";
const row = (n: number, draw: (i: number) => ReactNode) =>
  Array.from({ length: n }, (_, i) => <g key={i}>{draw(i)}</g>);
const dark = "#0a1121",
  edge = "#607888";
function Lamp({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d={`M-132 ${1190 - y}V34Q-132 -42 -48 -24L16 -14`}
        fill="none"
        stroke={dark}
        strokeWidth="21"
      />
      <path d="M-55 -4L-36 -26H29L54 -4Z" />
    </g>
  );
}
function Facade({ s }: { s: number }) {
  return (
    <g fill={dark}>
      {s === 0 ? (
        <>
          <path d="M-210 1180V493H192V1180M839 1180V493H1290V1180" />
          {[100, 911].map((x) => (
            <g key={x} transform={`translate(${x} 0)`}>
              <path fill="#39495a" d="M-76 1160V456H73V1160Z" />
              <path d="M20 1160V480H74V1160M-101 533V458H95V533Z" />
              <path fill="#b28767" d="M-80 557H20V565H-80Z" />
              <path d="M-99 1155V1030H96V1155Z" />
            </g>
          ))}
          <path d="M-82 470L112 312L540 212L969 314L1194 477H900Q540 332 165 477Z" />
          <path fill="#415065" d="M-58 427L540 199L1141 427L540 267Z" />
          <path fill="#bb8862" d="M173 475Q540 315 840 475Q540 347 173 485Z" />
          {row(15, (i) => (
            <path
              transform={`translate(${i * 31 - 110} 0) skewY(9)`}
              d="M0 1080V656L7 622L14 656V1080Z"
            />
          ))}
          <path d="M-150 662L341 740V759L-150 682M-150 944L341 1022V1044L-150 965" />
          <path d="M763 1060V625H792V1060Z" />
          <path stroke="#cfad88" strokeWidth="27" d="M780 671L492 487" />
          <path
            stroke="#943e42"
            strokeDasharray="47 41"
            strokeWidth="28"
            d="M780 671L492 487"
          />
        </>
      ) : s === 1 ? (
        <>
          {row(10, (i) => (
            <g transform={`translate(${(i - 4) * 505} 0)`}>
              <path
                stroke="#192439"
                strokeWidth="6"
                d="M-2 649L507 649V700L190 721L127 792V1200H36V748L-2 739Z"
              />
              <path fill="#405468" d="M-2 649L507 649V668L-2 668Z" />
              <path d="M-1 1150V1022H506V1150Z" />
              {row(8, (j) => (
                <path fill="#6a818f" d={`M${j * 64} 1045h38v9h-38z`} />
              ))}
            </g>
          ))}
        </>
      ) : s === 2 ? (
        <>
          <path d="M-200 1260V-300L267 618V1120L-200 1330M1240 1340L769 1120V599L1240 14Z" />
          <path fill="url(#wall)" d="M263 640H773V1119H263Z" />
          {row(12, (i) => (
            <path
              d={`M267 ${670 + i * 38}h501m${-70 - (i % 2) * 51} 0v38m-305 -38v38`}
              stroke="#1c2738"
              strokeWidth="4"
            />
          ))}
          <path
            d="M-100 193L245 697V1080L-100 1186M1190 279L802 687V1080L1190 1200"
            fill="#253144"
          />
          <path
            d="M98 0V882Q98 930 143 930H169V1160M986 1210V372L1102 225"
            stroke="#101424"
            strokeWidth="41"
            fill="none"
          />
          <path d="M87 0V877M973 1095V370" stroke={edge} strokeWidth="6" />
          <path
            d="M0 155Q410 830 1160 122M0 79Q380 720 1180 311M0 455Q690 713 1190 233"
            stroke={dark}
            strokeWidth="8"
            fill="none"
          />
          <path
            d="M278 1109V906L406 913V1109M305 1102L304 951H389V1102"
            fillRule="evenodd"
          />
          <path
            d="M276 644l60 -38 52 32 73 -54 90 55 75 -39 75 40 58 -50"
            fill="none"
            stroke={dark}
            strokeWidth="9"
          />
        </>
      ) : (
        <>
          <path d="M378 1170V545L801 296L1344 561V1170Z" fill="#34384b" />
          <path d="M220 616L799 205L1370 596L794 342L362 663Z" />
          <path fill="#876351" d="M248 590L798 195L1300 559L798 224Z" />
          <path d="M397 712L1180 558V652L397 800Z" />
          <path d="M679 1110V704H891V1110Z" fill="#ffce88" />
          <path d="M693 1110V705L818 744V1110M936 919V709H1133V919Z" />
          <path
            fill="#d89964"
            d="M951 725H1009V894H951ZM1023 725H1085V894H1023Z"
          />
          <path d="M539 1100H1178V1151H495V1125H539Z" />
          <path
            fill="#aa8169"
            d="M539 1100H1178V1107H539M495 1124H1178V1132H495"
          />
          <path d="M-80 1187V990H465V1187Z" />
          {row(14, (i) => (
            <path
              transform={`translate(${i * 39 - 70} 0)`}
              d="M0 1033V860L16 831L32 860V1033Z"
            />
          ))}
          <path d="M91 1000L128 550L19 253L168 488L318 223L187 601L210 1000Z" />
          {row(12, (i) => (
            <circle
              cx={118 + 209 * Math.sin(i * 4)}
              cy={165 + i * 22}
              r={111 - (i % 3) * 21}
            />
          ))}
        </>
      )}
    </g>
  );
}
export const lamps = [
  [277, 510],
  [801, 433],
  [624, 692],
  [859, 683],
];
export const shift = (x: number, d: number) => `translate(${-x * d} 0)`;
export function SetArt({
  s,
  x,
  sweep,
  children,
}: {
  s: number;
  x: number;
  sweep?: number;
  children?: ReactNode;
}) {
  const [lx, ly] = lamps[s];
  return (
    <>
      <LightDefs />
      <path fill="url(#sky)" d="M-100 -100H1200V1300H-100Z" />
      <g transform={shift(x, 0.13)}>
        <circle
          cx={[665, 319, 492, 347][s]}
          cy={[585, 319, 365, 335][s]}
          r="64"
          fill="#abc3c7"
        />
        {row(32, (i) => (
          <g
            transform={`translate(${i * 91 - 810} ${780 + 143 * Math.sin(i * 14 + s)})`}
          >
            <path d="M0 500V0H29V-39H66V0H100V500Z" fill="#27394f" />
            <path
              d="M13 48h12v18H13Zm19 0h12v18H32M60 95h12v17H60"
              fill="#aa9780"
              opacity=".48"
            />
          </g>
        ))}
      </g>
      <path fill="#9ebbc9" opacity=".12" d="M0 998L1080 779V1120H0Z" />
      <path fill="url(#road)" d="M-100 1060H1200V2100H-100Z" />
      <g transform={shift(x, 0.52)}>
        <Facade s={s} />
        {s < 2 && <Lamp x={lx} y={ly} />}
        {(s === 2 || s === 3) && (
          <path d={`M${lx - 47} ${ly}l20 -34h55l20 34Z`} fill={dark} />
        )}
        <Pool x={lx} y={ly} />
      </g>
      <g transform={shift(x, 1)}>
        {s === 1 ? (
          row(18, (i) => (
            <path
              fill="#9babac"
              opacity=".68"
              d={`M${i * 310 - 2330} 1619h181l-46 26h-183z`}
            />
          ))
        ) : (
          <path
            fill={dark}
            opacity=".66"
            d={
              [
                "M-331 1980L429 1117L-302 1350M1418 1940L671 1120L1388 1300",
                "",
                "M-331 1990L269 1114L-312 1355M1478 2010L766 1114L1412 1381",
                "M-210 1890Q800 1610 761 1150Q1035 1582 1600 1622V2140H-210Z",
              ][s]
            }
          />
        )}
        {row(34, (i) => (
          <path
            transform={`translate(${lx + 81 * Math.sin(i * 37)} ${1205 + i * 16})`}
            fill="#ffd999"
            opacity=".19"
            d={`M0 0l${33 + i * 2} -3 -32 7 -139 2Z`}
          />
        ))}
        {row(68, (i) => (
          <path
            transform={`translate(${i * 67 - 2200} ${1246 + ((i * 97) % 625)})`}
            fill="#091224"
            d="M-73 0L34 -3L14 2L127 1L-6 6Z"
          />
        ))}
        {sweep !== undefined && <Sweep x={sweep} />}
        {children}
      </g>
      <g transform={shift(x, 1.49)} fill="#060a16">
        {s === 1 ? (
          row(14, (i) => <path d={`M${i * 532 - 3300} 2050v-297h42v297Z`} />)
        ) : (
          <path
            d={
              [
                "M-205 0H41V2020H-205ZM-209 1760L281 2030H-209Z",
                "",
                "M-212 1600L189 1770L314 2030H-212ZM1230 1480L961 1735V2020H1230Z",
                "M1245 1940L665 1788L978 1789L725 1590L1058 1738L943 1437L1167 1652Z",
              ][s]
            }
          />
        )}
      </g>
      <path
        fill="url(#inkdots)"
        opacity=".45"
        d="M0 0H1080L0 214ZM0 1690L1080 1874V1920H0Z"
      />
    </>
  );
}
