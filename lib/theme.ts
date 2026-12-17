export const THEME_KEY = 'glamslot-theme'

// Runs in <head> before the page paints, so there is no light-to-dark flash on load.
// First visit follows the device setting; after that the saved choice wins.
export const themeInitScript = `(function(){try{var t=localStorage.getItem('${THEME_KEY}');if(!t){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}if(t==='dark'){document.documentElement.classList.add('dark')}}catch(e){}})();`

export function toggleTheme() {
  const root = document.documentElement
  const next = root.classList.contains('dark') ? 'light' : 'dark'
  root.classList.toggle('dark', next === 'dark')
  try {
    localStorage.setItem(THEME_KEY, next)
  } catch {
    /* storage can be blocked; the theme still changes for this visit */
  }
}