import { Figure } from "./actor";
import { signal, pair, driver, stride } from "./tests";
import { Bike } from "./bike";
import { ride } from "./vehicle";
export function Pairs() {
  return (
    <svg width="2160" height="2400" viewBox="0 0 2160 2400">
      <rect width="2160" height="2400" fill="#415266" />
      {[
        signal(38)[0],
        signal(52)[0],
        signal(80)[0],
        stride(101),
        signal(130)[1],
        pair(56, true).victim,
        pair(65, false).sender,
        driver(82),
      ].map((actor, i) =>
        [false, true].map((mirror, j) => (
          <g
            key={i + "-" + j}
            transform={`translate(${(i % 2) * 1080 + j * 540 + (i < 3 ? 320 - 100 * j : 270)} ${Math.floor(i / 2) * 600 + (i === 7 ? 526 : 334)}) scale(${i === 7 ? 0.92 : 1.12})`}
          >
            {i === 7 && (
              <g transform={mirror ? "scale(-1 1)" : "scale(1)"}>
                <Bike dip={ride(82).dip} />
              </g>
            )}
            <Figure a={{ ...actor, mirror }} />
          </g>
        )),
      )}
    </svg>
  );
}
