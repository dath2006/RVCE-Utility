/* eslint-disable react/prop-types */

import { useState } from "react";
import { M3eButton } from "@m3e/react/button";
import { M3eDialog, M3eDialogAction } from "@m3e/react/dialog";
import { M3eIcon } from "@m3e/react/icon";
import { M3eIconButton } from "@m3e/react/icon-button";

const seeds = [
  ["Indigo", "#292f61"],
  ["Violet", "#6750a4"],
  ["Blue", "#0061a4"],
  ["Teal", "#006a6a"],
  ["Green", "#386a20"],
  ["Olive", "#6d5e00"],
  ["Orange", "#9a4600"],
  ["Red", "#b3261e"],
  ["Pink", "#984061"],
];

function ThemePicker({ seed, setSeed }) {
  const [open, setOpen] = useState(false);
  const custom = !seeds.some(([, hex]) => hex === seed);

  return (
    <>
      <M3eIconButton aria-label="Choose theme colour" onClick={() => setOpen(true)}>
        <M3eIcon variant="rounded" name="palette" />
      </M3eIconButton>
      <M3eDialog open={open} dismissible onClosed={() => setOpen(false)}>
        <span slot="header">Theme colour</span>
        <div className="seed-grid">
          {seeds.map(([name, hex]) => (
            <button
              key={hex}
              type="button"
              className="seed"
              style={{ background: hex }}
              aria-label={name}
              aria-pressed={seed === hex}
              title={name}
              onClick={() => setSeed(hex)}
            />
          ))}
          <label className="seed seed--custom" data-selected={custom} title="Custom colour">
            <M3eIcon variant="rounded" name="colorize" />
            <input
              type="color"
              aria-label="Custom colour"
              value={seed}
              onChange={(event) => setSeed(event.target.value)}
            />
          </label>
        </div>
        <div slot="actions">
          <M3eButton>
            <M3eDialogAction>Done</M3eDialogAction>
          </M3eButton>
        </div>
      </M3eDialog>
    </>
  );
}

export default ThemePicker;
