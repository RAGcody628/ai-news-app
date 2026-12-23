// 다크/라이트 모드 공통 값. 서버(app/layout.tsx)와 클라이언트(components/theme-toggle.tsx)가 함께 쓴다.

// 사용자가 고른 테마를 저장하는 localStorage 키
export const THEME_STORAGE_KEY = "theme";

// 첫 화면이 그려지기 전에 <html>에 dark 클래스를 붙여 새로 고침 때 깜빡이지 않게 한다.
// 저장된 값이 없으면 시스템 설정을 따른다.
export const themeInitScript = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t==="dark"||(t!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches)){document.documentElement.classList.add("dark")}}catch(e){}})();`;
