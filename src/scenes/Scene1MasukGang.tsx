import { useCurrentFrame } from "remotion";
import { entry as t } from "../config/timeline";
import { Street, VFX } from "../components/VFX";
import { CameraRig, ramp } from "../components/CameraRig";
import { Bubble, Caption, Label, Type, red } from "../components/ComicUI";
import { colors } from "../components/Stickman";
import { Motorcycle } from "../components/Motorcycle";
export function Scene1MasukGang() {
  const f = useCurrentFrame(),
    pause = f >= t.freeze && f < t.resume,
    go = ramp(f, t.launch, 540),
    d = 11 * (Math.min(t.freeze, f) + Math.max(0, f - t.resume)),
    wait = f >= t.ambush;
  return (
    <>
      <CameraRig rotation={wait ? -3 : 0} from={t.ambush}>
        <Street travel={wait ? 2100 + go * go * 850 : d} />
        <g
          transform={
            "translate(" + (2220 - Math.min(d, 2100) - go * go * 520) + " 0)"
          }
          fill="#0c1426"
        >
          <path d="M-540 1200V434H637V1170H491V586H-190V1200Z" />
          <path d="M-181 586H490V1136H-181Z" opacity=".72" />
        </g>
        {!wait ? (
          <Motorcycle
            x={
              650 -
              600 * (1 - ramp(f, 0, 85)) ** 2 +
              950 * ramp(f, 238, 311) ** 2
            }
            travel={d}
          />
        ) : (
          <>
            <Motorcycle
              x={197 + go * go * 800}
              riders={["cop", "cop"]}
              s={0.78}
              y={1167}
              travel={go * go * 1600}
            />
            <Motorcycle
              x={649 + go * go * 1030}
              riders={["heavy"]}
              s={1.06}
              travel={go * go * 1880}
            />
          </>
        )}
      </CameraRig>
      <VFX speed={go} />
      {!wait && <Caption>Perjalanan pulang — masuk gang komplek rumah</Caption>}
      {pause && (
        <>
          <Label
            x={213}
            y={639}
            to={[333, 794]}
            title="Abil"
            sub="(Adik Rui • Rambut ikal)"
            color={colors.abil}
          />
          <Label
            x={514}
            y={479}
            to={[512, 777]}
            title="Rui"
            sub="(Rambut lurus • Lebih tinggi)"
            w={362}
            color={colors.rui}
          />
          <Label
            x={849}
            y={635}
            to={[695, 801]}
            title="Dinda"
            sub="(Pasangan Rui • Berhijab)"
            color={colors.dinda}
          />
        </>
      )}
      {wait && f < t.launch - 36 && (
        <Label
          x={540}
          y={1480}
          w={684}
          to={[648, 931]}
          title="Polisi Preman — Sudah menunggu"
        />
      )}
      {f >= t.shout && (
        <g opacity={1 - ramp(f, t.launch, t.launch + 9)}>
          <Type x={146} y={744} size={130 + 10 * Math.sin(f * 0.3)} color={red}>
            (!)
          </Type>
          <Bubble lines={["HEI! KEJAR!"]} kind="shout" from={t.shout} />
        </g>
      )}
    </>
  );
}
