"use client";

export function ThemePicker() {
  return (
    <label>
      Theme
      <select defaultValue="system" onChange={event => {
        document.documentElement.dataset.theme = event.target.value;
      }}>
        <option value="system">System</option>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>
    </label>
  );
}
