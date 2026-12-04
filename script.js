'use strict';

const themeStorageKey = 'velunio.theme';

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const nextTheme = theme === 'dark' ? 'light' : 'dark';
  const label = nextTheme === 'light' ? 'Light mode' : 'Dark mode';
  for (const button of document.querySelectorAll('.theme-toggle')) {
    button.setAttribute('aria-label', `Switch to ${nextTheme} mode`);
    button.querySelector('.theme-toggle-label').textContent = label;
  }
  document.querySelector('meta[name="theme-color"]')
    .setAttribute('content', theme === 'dark' ? '#141321' : '#fcfbf8');
}

// Apply the saved choice before styles load; a new visitor always starts in dark mode.
let initialTheme = 'dark';
try {
  if (localStorage.getItem(themeStorageKey) === 'light') initialTheme = 'light';
} catch {
  // Appearance still works when browser storage is unavailable.
}
applyTheme(initialTheme);

function initialiseControls() {
  applyTheme(document.documentElement.dataset.theme);
  for (const button of document.querySelectorAll('.theme-toggle')) {
    button.addEventListener('click', () => {
      const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme(theme);
      try {
        localStorage.setItem(themeStorageKey, theme);
      } catch {
        // Keep the current-page choice without requiring storage permission.
      }
    });
  }

  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  function selectTab(selectedTab, moveFocus = false) {
    for (const tab of tabs) {
      const selected = tab === selectedTab;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
    }
    if (moveFocus) selectedTab.focus();
  }

  for (const [index, tab] of tabs.entries()) {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', (event) => {
      let nextIndex;
      switch (event.key) {
        case 'ArrowRight': nextIndex = (index + 1) % tabs.length; break;
        case 'ArrowLeft': nextIndex = (index - 1 + tabs.length) % tabs.length; break;
        case 'Home': nextIndex = 0; break;
        case 'End': nextIndex = tabs.length - 1; break;
        default: return;
      }
      event.preventDefault();
      selectTab(tabs[nextIndex], true);
    });
  }
  if (tabs.length > 0) selectTab(tabs[0]);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initialiseControls, { once: true });
} else {
  initialiseControls();
}
