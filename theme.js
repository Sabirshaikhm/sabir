// ========================================
// SABIR PORTFOLIO - THEME MANAGER
// ========================================

(() => {

    const root = document.documentElement;

    const storageKey = "sabir-portfolio-theme";

    const systemTheme = window.matchMedia(
        "(prefers-color-scheme: dark)"
    );

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    let switching = false;

    let savedTheme = null;


    // ========================================
    // GET SAVED THEME
    // ========================================

    try {

        savedTheme = localStorage.getItem(storageKey);

    } catch (error) {

        console.warn("Theme storage unavailable.");

    }


    // ========================================
    // DETECT SYSTEM THEME
    // ========================================

    function getSystemTheme() {

        return systemTheme.matches
            ? "dark"
            : "light";

    }


    // ========================================
    // INITIAL THEME
    // ========================================

    let currentTheme = (
        savedTheme === "dark" ||
        savedTheme === "light"
    )
        ? savedTheme
        : getSystemTheme();

    root.dataset.theme = currentTheme;


    // ========================================
    // UPDATE BUTTON
    // ========================================

    function updateButton() {

        const button = document.getElementById(
            "theme-toggle"
        );

        if (!button) return;

        const label = currentTheme === "dark"
            ? "Switch to light mode"
            : "Switch to dark mode";

        button.setAttribute("aria-label", label);

        button.title = label;

    }


    // ========================================
    // APPLY THEME
    // ========================================

    function applyTheme(theme, save = true) {

        currentTheme = theme;

        root.dataset.theme = theme;

        if (save) {

            savedTheme = theme;

            try {

                localStorage.setItem(
                    storageKey,
                    theme
                );

            } catch (error) {

                console.warn(
                    "Unable to save theme preference."
                );

            }

        }

        updateButton();


        // Notify Three.js

        window.dispatchEvent(

            new CustomEvent("themechange", {

                detail: {

                    theme: theme

                }

            })

        );

    }


    // ========================================
    // CIRCULAR THEME ANIMATION
    // ========================================

    async function toggleTheme(event) {

        if (switching) return;

        const nextTheme = currentTheme === "dark"
            ? "light"
            : "dark";


        // Fallback for unsupported browsers

        if (
            !document.startViewTransition ||
            reducedMotion.matches
        ) {

            applyTheme(nextTheme);

            return;

        }

        switching = true;

        const button = event.currentTarget;

        const rect = button.getBoundingClientRect();

        const x = rect.left + rect.width / 2;

        const y = rect.top + rect.height / 2;


        // Calculate maximum circle radius

        const radius = Math.hypot(

            Math.max(x, window.innerWidth - x),

            Math.max(y, window.innerHeight - y)

        );


        try {

            root.classList.add("theme-revealing");

            const transition = document.startViewTransition(
                () => {

                    applyTheme(nextTheme);

                }
            );

            await transition.ready;

            const animation = root.animate(

                {

                    clipPath: [

                        `circle(0px at ${x}px ${y}px)`,

                        `circle(${radius}px at ${x}px ${y}px)`

                    ]

                },

                {

                    duration: 750,

                    easing: "cubic-bezier(0.65, 0, 0.35, 1)",

                    pseudoElement: "::view-transition-new(root)"

                }

            );

            await animation.finished;

            await transition.finished;

        } catch (error) {

            if (currentTheme !== nextTheme) {

                applyTheme(nextTheme);

            }

        } finally {

            root.classList.remove("theme-revealing");

            switching = false;

        }

    }


    // ========================================
    // INITIALIZE BUTTON
    // ========================================

    document.addEventListener(
        "DOMContentLoaded",
        () => {

            const button = document.getElementById(
                "theme-toggle"
            );

            if (!button) return;

            updateButton();

            button.addEventListener(
                "click",
                toggleTheme
            );

        }
    );


    // ========================================
    // SYSTEM THEME CHANGES
    // ========================================

    systemTheme.addEventListener("change", () => {

        if (!savedTheme) {

            applyTheme(
                getSystemTheme(),
                false
            );

        }

    });


    // ========================================
    // SYNC BETWEEN BROWSER TABS
    // ========================================

    window.addEventListener("storage", event => {

        if (event.key !== storageKey) return;

        savedTheme = event.newValue;

        if (
            savedTheme === "dark" ||
            savedTheme === "light"
        ) {

            applyTheme(savedTheme, false);

        } else {

            applyTheme(getSystemTheme(), false);

        }

    });

})();