import { Figure } from "./actor";
import { fight } from "./story";
import { rider } from "./ride";
export function Paired() {
  return (
    <>
      <rect width="1080" height="1920" fill="#637586" />
      {[
        rider(590, "dinda", 0),
        fight(681).victim,
        fight(681).attacker,
        fight(721).attacker,
      ].map((a, i) =>
        [false, true].map((mirror, j) => (
          <g
            key={i + "-" + j}
            transform={
              "translate(" +
              (240 + j * 580) +
              " " +
              (i * 475 + (i === 0 ? 475 : 292)) +
              ")"
            }
          >
            {/* Match the original 87-unit side projection in both diagnostic columns. */}
<Figure a={{ ...a, mirror, bike: i >= 2 || a.bike }} />
          </g>
        )),
      )}
    </>
  );
}

