"use client";

import type { FrontierPickerOption } from "@/lib/data/modelFamilies";

type ModelFamilyPickerProps = {
  options: FrontierPickerOption[];
  value: FrontierPickerOption | null;
  onChange: (option: FrontierPickerOption) => void;
};

export function ModelFamilyPicker({
  options,
  value,
  onChange,
}: ModelFamilyPickerProps) {
  return (
    <div className="mt-6">
      <label
        htmlFor="model-family-picker"
        className="block text-sm font-medium text-text-primary"
      >
        Choose a model
      </label>
      <select
        id="model-family-picker"
        className="mt-2 w-full rounded-xl border border-border bg-white px-4 py-3 text-sm text-text-primary shadow-sm outline-none focus:border-accent"
        value={value?.id ?? ""}
        onChange={(event) => {
          const next = options.find((option) => option.id === event.target.value);
          if (next) onChange(next);
        }}
      >
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
