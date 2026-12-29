/* eslint-disable react/prop-types */

import { useMemo, useState } from "react";
import { M3eButton } from "@m3e/react/button";
import { M3eDialog, M3eDialogAction } from "@m3e/react/dialog";
import { M3eIcon } from "@m3e/react/icon";
import { M3eIconButton } from "@m3e/react/icon-button";
import { M3eTheme } from "@m3e/react/theme";
// relative paths: the package index adds 17 kB gzipped and its "exports" blocks subpaths
import { Hct } from "../../node_modules/@material/material-color-utilities/hct/hct.js";
import {
  argbFromHex,
  hexFromArgb,
} from "../../node_modules/@material/material-color-utilities/utils/string_utils.js";

import { Check } from "@/lib/icons";

const DEFAULT_SEED = "#292f61";
const presets = [
  ["Indigo", DEFAULT_SEED],
  ["Violet", "#6750a4"],
  ["Blue", "#0061a4"],
  ["Teal", "#006a6a"],
  ["Green", "#386a20"],
  ["Olive", "#6d5e00"],
  ["Orange", "#9a4600"],
  ["Red", "#b3261e"],
  ["Pink", "#984061"],
  ["Plum", "#7b4e7f"],
];

// The tonal-spot palette is driven by the seed's hue, so hue is the only axis worth offering.
const hueOf = (hex) => Math.round(Hct.fromInt(argbFromHex(hex)).hue) % 360;
const seedOf = (hue) => hexFromArgb(Hct.from(hue, 48, 40).toInt());
const hueTrack = () =>
  `linear-gradient(90deg, ${Array.from({ length: 13 }, (_, i) =>
    hexFromArgb(Hct.from(i * 30, 48, 55).toInt()),
  ).join(", ")})`;

function ThemePicker({ seed, setSeed, scheme }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [before, setBefore] = useState(seed);
  const [draft, setDraft] = useState(null);
  const [slider, setSlider] = useState(null);

  const track = useMemo(hueTrack, []);
  // Keep the dragged value: converting hex back to hue can be off by a degree.
  const hue = slider?.seed === seed ? slider.hue : hueOf(seed);
  const name = presets.find(([, hex]) => hex === seed)?.[0] ?? "Custom";

  const show = () => {
    setBefore(seed);
    setMounted(true);
    setOpen(true);
  };

  const changeHue = (event) => {
    const value = Number(event.target.value);
    const next = seedOf(value);
    setSlider({ hue: value, seed: next });
    setSeed(next);
  };

  const changeHex = (event) => {
    const value = event.target.value.trim();
    setDraft(value);
    const match = value.match(/^#?([0-9a-f]{6})$/i);
    if (match) setSeed(`#${match[1].toLowerCase()}`);
  };

  return (
    <>
      <M3eIconButton aria-label="Choose theme colour" onClick={show}>
        <M3eIcon variant="rounded" name="palette" />
      </M3eIconButton>
      <M3eDialog
        className="theme-dialog"
        open={open}
        onCancel={() => setSeed(before)}
        onClosed={() => setOpen(false)}
      >
        <span slot="header">Theme colour</span>
        {mounted && (
          <div className="theme-picker">
            <div className="theme-preview" aria-hidden="true">
              <div className="theme-preview-text">
                <strong>{name}</strong>
                <span>Live preview</span>
              </div>
              <span className="theme-preview-chip">Chip</span>
              <span className="theme-preview-button">Button</span>
              <span className="theme-preview-fab">
                <M3eIcon variant="rounded" name="palette" />
              </span>
            </div>

            <div className="seed-grid" role="radiogroup" aria-label="Preset colours">
              {presets.map(([label, hex]) => (
                <label key={hex} className="seed" title={label}>
                  <input
                    type="radio"
                    name="seed"
                    className="sr-only"
                    aria-label={label}
                    checked={seed === hex}
                    onChange={() => setSeed(hex)}
                  />
                  {/* a nested theme resolves the M3 roles this preset would produce */}
                  <M3eTheme color={hex} scheme={scheme}>
                    <span className="seed-dot">
                      <span />
                      <span />
                      <span />
                    </span>
                  </M3eTheme>
                  <Check className="seed-check" size={20} />
                </label>
              ))}
            </div>

            <label className="theme-field">
              <span>Custom hue</span>
              <input
                type="range"
                className="hue-slider"
                min="0"
                max="359"
                value={hue}
                style={{ "--track": track, "--thumb": seedOf(hue) }}
                onChange={changeHue}
              />
            </label>

            <label className="theme-field">
              <span>Hex code</span>
              <span className="hex-input">
                <span className="hex-swatch" style={{ background: seed }} />
                <input
                  type="text"
                  spellCheck="false"
                  maxLength={7}
                  value={draft ?? seed}
                  aria-invalid={draft !== null && !/^#?[0-9a-f]{6}$/i.test(draft)}
                  onChange={changeHex}
                  onBlur={() => setDraft(null)}
                />
              </span>
            </label>
          </div>
        )}
        <div slot="actions" className="theme-actions">
          <M3eButton
            className="theme-reset"
            disabled={seed === DEFAULT_SEED}
            onClick={() => setSeed(DEFAULT_SEED)}
          >
            Reset
          </M3eButton>
          <M3eButton onClick={() => setSeed(before)}>
            <M3eDialogAction>Cancel</M3eDialogAction>
          </M3eButton>
          <M3eButton variant="filled">
            <M3eDialogAction>Done</M3eDialogAction>
          </M3eButton>
        </div>
      </M3eDialog>
    </>
  );
}

export default ThemePicker;
