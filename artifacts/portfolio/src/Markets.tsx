import { useState } from "react";
const pins: [string, number, number][] = [
  ["United States", 223, 138],
  ["Japan", 884, 150],
  ["Canada", 215, 87],
  ["United Kingdom", 491, 98],
  ["Saudi Arabia", 622, 191],
  ["Kuwait", 635, 167],
  ["Bahrain", 644, 179],
  ["United Arab Emirates", 655, 186],
  ["Egypt", 583, 175],
];
export function Markets() {
  const [selected, set] = useState(0);
  return (
    <>
      <h2>Building Digital Experiences Across Borders</h2>
      <p>
        Over the past five years, I have collaborated with clients and
        businesses from more than 9 countries, delivering digital solutions
        tailored to different markets, industries, and business needs.
      </p>
      <div className="panel">
        <small>Client market</small>
        <h3 aria-live="polite">{pins[selected]?.[0]}</h3>
        <svg viewBox="0 0 1000 430" width="100%">
          <defs>
            <pattern
              id="dots"
              width="6"
              height="6"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="3" cy="3" r="2" fill="#425868" />
            </pattern>
          </defs>
          <path
            fill="url(#dots)"
            d="M15 85L50 47 105 55 158 38 225 50 251 25 312 45 273 69 299 88 322 72 348 110 290 130 265 158 270 185 245 165 222 177 237 200 255 192 274 221 228 204 181 157 156 101  90 76 34 95Z M311 33L400 9 453 26 403 78 360 93Z M268 222L304 207 340 222 351 245 404 261 385 305 356 319 323 382 321 410 302 390 300 315 273 282 257 248Z M474 168L511 148 569 160 598 164 630 225 648 221 607 275 608 296 566 348 543 341 529 294 534 261 508 232 468 233 449 201Z M626 302L643 277 634 319 619 325Z M475 125L507 112 523 88 543 54 577 40 589 67 659 41 704 52 750 24 799 44 922 43 984 66 931 90 912 130 882 108 856 136 866 161 832 190 804 194 814 226 787 202 777 229 758 193 738 188 711 236 682 192 651 181 659 199 620 219 592 167 570 145 537 129 549 151 514 127 493 151 470 146Z M479 108L491 81 500 109Z M871 166L897 121 890 152Z M770 231L820 266 793 262Z M822 247L846 215 857 249Z M870 247L912 251 935 270 891 265Z M816 307L851 288 866 271 889 289 900 264 931 324 912 364 872 341 819 354Z M969 347L988 361 953 393Z"
          />
          {pins.map(([name, x, y], i) => (
            <g
              key={name}
              onMouseEnter={() => set(i)}
              onClick={() => set(i)}
              style={{ cursor: "pointer" }}
              fill="#51f2b8"
            >
              <circle cx={x} cy={y} r={selected === i ? 17 : 9} opacity=".23" />
              <circle cx={x} cy={y} r={selected === i ? 6 : 4} />
            </g>
          ))}
        </svg>
        <div className="row filters">
          {pins.map(([name], i) => (
            <button
              key={name}
              aria-pressed={selected === i}
              onMouseEnter={() => set(i)}
              onClick={() => set(i)}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
