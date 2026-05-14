import { useEffect } from "react";
import { useThemeStore } from "../store/themeStore"

export  const useThemeInit = () => {
    const { theme, setTheme, syncWithSystem} = useThemeStore();

    useEffect(() => {
        // 초기 태마 설정
        setTheme(theme);

        // 테마 뱐걍 감지
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        mediaQuery.addEventListener('change', syncWithSystem);

        return () => {
            mediaQuery.removeEventListener('change', syncWithSystem);
        };
    },[])
}