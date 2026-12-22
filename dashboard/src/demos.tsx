import { useState } from "react";
export default function Demo({ title }: { title: string }) {
  const [n, setN] = useState(10);
  const [step, setStep] = useState(0);
  const [target, setTarget] = useState(17);
  if (title === "Time complexity")
    return (
      <section className="demo">
        <label>
          Input size · {n.toLocaleString()} items
          <input
            type="range"
            min="1"
            max="1000"
            value={n}
            onChange={(e) => setN(+e.target.value)}
          />
        </label>
        {[
          [Math.ceil(Math.log2(n + 1)), "Binary search"],
          [n, "One scan"],
          [n * n, "Two full nested loops"],
        ].map(([v, t]) => (
          <div key={t}>
            <div className="between">
              <small>{t}</small>
              <strong>{v.toLocaleString()}</strong>
            </div>
            <div className="meter">
              <i
                style={{
                  width: Math.max(1, (100 * Number(v)) / (n * n)) + "%",
                }}
              />
            </div>
          </div>
        ))}
        <small>
          Compare worst-case steps for these example loops. Move the slider to
          see how the work grows.
        </small>
      </section>
    );
  if (title !== "Binary search") return null;
  const a = [1, 3, 4, 7, 9, 12, 14, 17, 23];
  let l = 0,
    r = a.length - 1;
  const trace = [];
  while (l <= r) {
    const m = (l + r) >> 1;
    trace.push({ l, r, m });
    if (a[m] === target) break;
    if (a[m] < target) l = m + 1;
    else r = m - 1;
  }
  const frame = trace[step];
  return (
    <section className="demo">
      <label>
        Search for
        <select
          value={target}
          onChange={(e) => {
            setStep(0);
            setTarget(+e.target.value);
          }}
        >
          {a.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </label>
      <div className="cells">
        {a.map((x, i) => (
          <b
            key={i}
            style={{
              opacity: i < frame.l || i > frame.r ? 0.3 : 1,
              background: i === frame.m ? "#b74412" : "#37383e",
            }}
          >
            {x}
          </b>
        ))}
      </div>
      <p>
        {a[frame.m] === target
          ? "Found " + target + " at index " + frame.m + "."
          : a[frame.m] < target
            ? "The middle is too small. Drop the left half including the middle."
            : "The middle is too large. Drop the right half including the middle."}
      </p>
      <button
        className="secondary"
        onClick={() => setStep((step + 1) % trace.length)}
      >
        {step === trace.length - 1 ? "Restart" : "Next comparison"}
      </button>
    </section>
  );
}
