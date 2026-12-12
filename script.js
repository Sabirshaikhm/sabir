// ==========================================
// SCROLL POSITION RESTORATION
// ==========================================

const scrollStorageKey = "sabir-portfolio-scroll";

const navigationEntry = performance.getEntriesByType(
    "navigation"
)[0];

const isPageReload = navigationEntry?.type === "reload";


let savedScrollPosition = null;


// GET PREVIOUS POSITION

if (isPageReload) {

    try {

        const storedPosition = sessionStorage.getItem(
            scrollStorageKey
        );

        if (storedPosition !== null) {

            const position = JSON.parse(storedPosition);

            if (

                position.url === location.href &&

                Number.isFinite(position.scrollY)

            ) {

                savedScrollPosition = position;

            }

        }

    } catch (error) {

        console.warn("Unable to read scroll position.");

    }

}


// SAVE CURRENT POSITION

function savePortfolioScroll() {

    try {

        const dashboard = document.querySelector(
            ".dashboard-section"
        );

        sessionStorage.setItem(

            scrollStorageKey,

            JSON.stringify({

                url: location.href,

                scrollY: window.scrollY,

                dashboardScroll: dashboard?.scrollTop || 0

            })

        );

    } catch (error) {

        console.warn("Unable to save scroll position.");

    }

}


// SAVE BEFORE REFRESH OR LEAVING

window.addEventListener(

    "pagehide",

    savePortfolioScroll

);


// RESTORE PREVIOUS POSITION

function restorePortfolioScroll() {

    if (!savedScrollPosition) return;

    const position = savedScrollPosition;

    const dashboard = document.querySelector(
        ".dashboard-section"
    );

    window.scrollTo({

        top: position.scrollY,

        left: 0,

        behavior: "instant"

    });

    if (dashboard) {

        dashboard.scrollTop =

            position.dashboardScroll || 0;

    }

    savedScrollPosition = null;

}










// ========================================
// SABIR.DEV - PORTFOLIO
// ========================================




async function loadProjects() {

    if (location.protocol === "file:") return;

    try {

        const response = await fetch("/api/projects", {

            cache: "no-store"

        });

        if (!response.ok) return;

        const type = response.headers.get("content-type");

        if (!type?.includes("application/json")) return;

        const projects = await response.json();

        if (!Array.isArray(projects)) return;

        const container = document.getElementById(
            "dynamic-projects"
        );

        const fragment = document.createDocumentFragment();

        projects.forEach(project => {

            if (!project || !project.title) return;

            const article = document.createElement("article");

            article.className = "project";

            const heading = document.createElement("div");

            heading.className = "project-heading";

            const category = document.createElement("p");

            category.className = "project-category";

            category.textContent = project.category || "PROJECT";

            const title = document.createElement("h3");

            title.textContent = project.title;

            heading.append(category, title);

            const details = document.createElement("div");

            details.className = "project-details";

            const description = document.createElement("p");

            description.textContent = project.description || "";

            details.append(description);

            if (/^https?:\/\//i.test(project.url || "")) {

                const link = document.createElement("a");

                link.href = project.url;

                link.target = "_blank";

                link.rel = "noopener noreferrer";

                link.className = "project-link";

                link.textContent = "View Project ↗";

                details.append(link);

            }

            article.append(heading, details);

            fragment.append(article);

        });

        container.replaceChildren(fragment);

    } catch (error) {

        console.warn("Additional projects unavailable.");

    }

}

loadProjects();


// ========================================
// PROJECT CARD MOUSE GLOW
// ========================================

document.addEventListener("pointermove", event => {

    const card = event.target.closest(".project");

    if (!card) return;

    const rect = card.getBoundingClientRect();

    card.style.setProperty(
        "--x",
        `${event.clientX - rect.left}px`
    );

    card.style.setProperty(
        "--y",
        `${event.clientY - rect.top}px`
    );

});


// ========================================
// LOAD THREE.JS
// ========================================

async function initializeWorkstation() {

    const THREE = await import(
        "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js"
    );


    // ========================================
    // ELEMENTS
    // ========================================

    const canvas = document.getElementById("webgl");

    const journey = document.querySelector(".journey");

    const stage = document.querySelector(".stage");

    const hero = document.querySelector(".hero-content");

    const terminal = document.querySelector(
        ".terminal-section"
    );

    const indicator = document.querySelector(
        ".scroll-indicator"
    );

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );


    // ========================================
    // THEME PALETTES
    // ========================================

    const palettes = {

        dark: {

            background: 0x0c0918,

            floor: 0x191622,

            wall: 0x29253b,

            panels: 0x39334e,

            desk: 0x30283c,

            legs: 0x101018,

            laptop: 0x858392,

            trackpad: 0x555261,

            keyboard: 0x101018,

            frame: 0x15141d,

            lamp: 0x161421,

            led: 0xb69aff,

            ambient: 0xe2d9ff,

            ground: 0x655881,

            sunlight: 0xf1eaff,

            purple: 0x8b5cf6,

            blue: 0x6366f1,

            ambientIntensity: 1.6,

            sunIntensity: 2.4,

            purpleIntensity: 7,

            blueIntensity: 3,

            lampIntensity: 5,

            exposure: 1.15

        },

        light: {

            background: 0xeeeaf9,

            floor: 0xd6d0e7,

            wall: 0xe1dbef,

            panels: 0xc8bfde,

            desk: 0xe9e6f1,

            legs: 0xaaa3bd,

            laptop: 0xd8d8e2,

            trackpad: 0xb5b5c6,

            keyboard: 0xb9b6c9,

            frame: 0x373343,

            lamp: 0xbab4cc,

            led: 0x9c82f5,

            ambient: 0xfffaff,

            ground: 0xd5cce9,

            sunlight: 0xfff5e7,

            purple: 0xb794f6,

            blue: 0xa5b4fc,

            ambientIntensity: 2.0,

            sunIntensity: 2.2,

            purpleIntensity: 2.2,

            blueIntensity: 1.2,

            lampIntensity: 1.2,

            exposure: 0.95

        }

    };

    let currentTheme =
        document.documentElement.dataset.theme || "dark";

    let palette = palettes[currentTheme];


    // ========================================
    // SCENE
    // ========================================

    const scene = new THREE.Scene();

    scene.background = new THREE.Color(
        palette.background
    );

    scene.fog = new THREE.Fog(
        palette.background,
        8,
        18
    );


    // ========================================
    // CAMERA
    // ========================================

    const camera = new THREE.PerspectiveCamera(

        42,

        stage.clientWidth / stage.clientHeight,

        0.01,

        100

    );


    // ========================================
    // RENDERER
    // ========================================

    const renderer = new THREE.WebGLRenderer({

        canvas,

        antialias: true,

        powerPreference: "high-performance"

    });

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 2)
    );

    renderer.setSize(
        stage.clientWidth,
        stage.clientHeight,
        false
    );

    renderer.shadowMap.enabled = true;

    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    renderer.outputColorSpace = THREE.SRGBColorSpace;

    renderer.toneMapping = THREE.ACESFilmicToneMapping;

    renderer.toneMappingExposure = palette.exposure;


    // ========================================
    // THEME MATERIAL REGISTRY
    // ========================================

    const themedMaterials = [];


    // ========================================
    // REUSABLE BOX
    // ========================================

    function box(

        width,
        height,
        depth,
        color,
        x,
        y,
        z,
        parent = scene,
        glow = false

    ) {

        const geometry = new THREE.BoxGeometry(
            width,
            height,
            depth
        );

        const resolvedColor = typeof color === "string"
            ? palette[color]
            : color;

        const material = glow

            ? new THREE.MeshBasicMaterial({

                color: resolvedColor,

                toneMapped: false

            })

            : new THREE.MeshStandardMaterial({

                color: resolvedColor,

                roughness: 0.6,

                metalness: 0.15

            });

        if (typeof color === "string") {

            themedMaterials.push({

                material,

                key: color

            });

        }

        const mesh = new THREE.Mesh(
            geometry,
            material
        );

        mesh.position.set(x, y, z);

        mesh.castShadow = !glow;

        mesh.receiveShadow = !glow;

        parent.add(mesh);

        return mesh;

    }


    // ========================================
    // ROOM
    // ========================================

    box(24, 0.18, 18, "floor", 0, -0.13, 0);

    box(24, 10, 0.17, "wall", 0, 4, -2.8);


    // Wall panels

    for (let i = 0; i < 14; i++) {

        box(

            0.045,
            6,
            0.08,

            "panels",

            -5 + i * 0.75,
            3,
            -2.65

        );

    }


    // Wall LED strip

    box(

        5,
        0.035,
        0.04,

        "led",

        0,
        2.9,
        -2.65,

        scene,
        true

    );


    // ========================================
    // DESK
    // ========================================

    box(6, 0.14, 1.9, "desk", 0, 1.22, 0);

    [-2.8, 2.8].forEach(x => {

        [-0.75, 0.75].forEach(z => {

            box(

                0.09,
                1.2,
                0.09,

                "legs",

                x,
                0.6,
                z

            );

        });

    });


    // Desk LED

    box(

        5.8,
        0.018,
        0.025,

        "led",

        0,
        1.17,
        0.955,

        scene,
        true

    );


    // ========================================
    // BOOKS
    // ========================================

    const bookColors = [

        0x392d67,
        0x75658a,
        0x514579

    ];

    bookColors.forEach((color, index) => {

        const book = box(

            0.85,
            0.11,
            0.55,

            color,

            -1.85,
            1.35 + index * 0.12,
            0.05

        );

        book.rotation.y = index * 0.05;

    });


    // ========================================
    // DESK LAMP
    // ========================================

    box(0.45, 0.06, 0.4, "lamp", 2.2, 1.32, -0.35);

    box(0.06, 1.25, 0.06, "lamp", 2.2, 1.95, -0.35);

    box(0.75, 0.09, 0.3, "lamp", 1.9, 2.6, -0.35);

    box(

        0.65,
        0.025,
        0.25,

        0xd8c6ff,

        1.9,
        2.54,
        -0.35,

        scene,
        true

    );


    // ========================================
    // LAPTOP BASE
    // ========================================

    box(

        1.85,
        0.085,
        1.08,

        "laptop",

        0,
        1.33,
        0

    );


    // Trackpad

    box(

        0.52,
        0.012,
        0.24,

        "trackpad",

        0,
        1.379,
        0.34

    );


    // ========================================
    // KEYBOARD
    // ========================================

    for (let row = 0; row < 4; row++) {

        for (let column = 0; column < 13; column++) {

            box(

                0.101,
                0.016,
                0.085,

                "keyboard",

                (column - 6) * 0.126,

                1.381,

                -0.33 + row * 0.116

            );

        }

    }


    // ========================================
    // LAPTOP LID
    // ========================================

    const laptopLid = new THREE.Group();

    laptopLid.position.set(0, 1.43, -0.5);

    scene.add(laptopLid);

    box(

        1.85,
        1.04,
        0.068,

        "frame",

        0,
        0.52,
        0,

        laptopLid

    );


    // ========================================
    // VS CODE CANVAS
    // ========================================

    const editorCanvas = document.createElement("canvas");

    editorCanvas.width = 1920;

    editorCanvas.height = 1024;

    const ctx = editorCanvas.getContext("2d");


    // ========================================
    // VS CODE THEME COLORS
    // ========================================

    const editorThemes = {

        dark: {

            background: "#101114",

            title: "#1b1c20",

            sidebar: "#18191d",

            activity: "#15161a",

            border: "#303139",

            text: "#e4e4e7",

            muted: "#9797a5",

            tag: "#569cd6",

            attribute: "#9cdcfe",

            value: "#ce9178",

            purple: "#c4b5fd",

            green: "#86efac",

            active: "#292b35",

            selected: "#32313f",

            terminal: "#17181c",

            orange: "#f78c6c"

        },

        light: {

            background: "#ffffff",

            title: "#f3f3f3",

            sidebar: "#f5f5f5",

            activity: "#eeeeef",

            border: "#dcdce4",

            text: "#262631",

            muted: "#626274",

            tag: "#800000",

            attribute: "#b00028",

            value: "#0000cc",

            purple: "#6d28d9",

            green: "#147d44",

            active: "#f2effb",

            selected: "#e4ddfa",

            terminal: "#f9f9fc",

            orange: "#bf4800"

        }

    };


    // ========================================
    // DRAWING HELPERS
    // ========================================

    function rect(x, y, w, h, color) {

        ctx.fillStyle = color;

        ctx.fillRect(x, y, w, h);

    }

    function text(

        content,
        x,
        y,
        color,
        size = 24,
        font = "Consolas, monospace"

    ) {

        ctx.fillStyle = color;

        ctx.font = `${size}px ${font}`;

        ctx.textBaseline = "middle";

        ctx.fillText(content, x, y);

    }

    function circle(x, y, radius, color) {

        ctx.beginPath();

        ctx.arc(
            x,
            y,
            radius,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = color;

        ctx.fill();

    }


    // ========================================
    // DRAW VS CODE EDITOR
    // ========================================

    function drawEditor(theme) {

        const c = editorThemes[theme];

        ctx.clearRect(0, 0, 1920, 1024);

        rect(0, 0, 1920, 1024, c.background);


        // Title bar

        rect(0, 0, 1920, 53, c.title);

        text("❯", 24, 27, "#3b82f6", 32);

        text(

            "File   Edit   Selection   View   Go   Run   ...",

            78,
            27,
            c.text,
            22,
            "Arial"

        );

        rect(720, 8, 640, 37, c.active);

        text(

            "sabir-portfolio",

            950,
            27,
            c.muted,
            21,
            "Arial"

        );

        text("−    □    ×", 1710, 27, c.text, 25);


        // Activity bar

        rect(0, 53, 76, 931, c.activity);

        rect(0, 66, 4, 65, c.purple);

        const icons = [

            "▤",
            "⌕",
            "⑂",
            "▷",
            "▦",
            "◇"

        ];

        icons.forEach((icon, index) => {

            text(

                icon,

                20,

                99 + index * 83,

                index === 0 ? c.text : c.muted,

                36,

                "Arial"

            );

        });

        circle(37, 880, 20, "#8b5cf6");

        text("S", 29, 881, "#ffffff", 25);

        text("⚙", 19, 950, c.muted, 34, "Arial");


        // Explorer

        rect(76, 53, 349, 931, c.sidebar);

        rect(424, 53, 1, 931, c.border);

        text("EXPLORER", 100, 92, c.text, 21, "Arial");

        text("···", 365, 92, c.muted, 27);

        text(

            "⌄  PORTFOLIO",

            97,
            151,

            c.text,
            23

        );

        const files = [

            "genesis.html",

            "layout.html",

            "notpacks.html"

        ];

        files.forEach((file, index) => {

            const y = 205 + index * 51;

            if (index === 0) {

                rect(77, y - 23, 347, 46, c.selected);

            }

            text("<>", 115, y, c.orange, 22);

            text(file, 160, y, c.text, 23);

        });

        rect(76, 880, 349, 1, c.border);

        text("› OUTLINE", 100, 905, c.muted, 21);

        rect(76, 932, 349, 1, c.border);

        text("› TIMELINE", 100, 958, c.muted, 21);


        // Editor tabs

        rect(425, 53, 1495, 66, c.title);

        files.forEach((file, index) => {

            const x = 425 + index * 270;

            rect(

                x,
                53,
                270,
                66,

                index === 0
                    ? c.background
                    : c.title

            );

            if (index === 0) {

                rect(x, 53, 270, 3, "#8b5cf6");

            }

            text("<>", x + 15, 87, c.orange, 21);

            text(

                file,

                x + 53,
                87,

                index === 0 ? c.text : c.muted,

                22

            );

            rect(x + 269, 53, 1, 66, c.border);

        });


        // Breadcrumb

        text(

            "genesis.html  ›  html  ›  body  ›  h1",

            452,
            144,

            c.muted,
            21

        );

        rect(425, 169, 1495, 1, c.border);


        // ========================================
        // HTML CODE DISPLAY
        // ========================================

        const codeLines = [

            [["<!DOCTYPE html>", c.tag]],

            [

                ["<html ", c.tag],
                ["lang", c.attribute],
                ["=", c.text],
                ['"en"', c.value],
                [">", c.tag]

            ],

            [],

            [["<head>", c.tag]],

            [

                ["    <title>", c.tag],

                ["Sabir | Developer", c.text],

                ["</title>", c.tag]

            ],

            [["</head>", c.tag]],

            [],

            [["<body>", c.tag]],

            [],

            [

                ["    <h1>", c.tag],

                ["Beyond Code.", c.purple],

                ["</h1>", c.tag]

            ],

            [

                ["    <h2>", c.tag],

                ["Into Possibilities.", c.purple],

                ["</h2>", c.tag]

            ],

            [],

            [["    <p>", c.tag]],

            [

                [

                    "        Exploring Artificial Intelligence,",

                    c.text

                ]

            ],

            [

                [

                    "        Machine Learning and Development.",

                    c.text

                ]

            ],

            [["    </p>", c.tag]],

            [],

            [["\x3C/body>", c.tag]],

            [["\x3C/html>", c.tag]]

        ];


        // Active line

        rect(

            425,
            190 + 9 * 31 - 15,
            1495,
            31,

            c.active

        );


        // Indentation guides

        rect(535, 295, 1, 375, c.border);

        rect(597, 558, 1, 105, c.border);


        // Draw syntax-highlighted code

        codeLines.forEach((line, index) => {

            const y = 190 + index * 31;

            text(

                String(index + 1).padStart(2, " "),

                458,
                y,

                index === 9 ? c.text : c.muted,

                22

            );

            let x = 535;

            line.forEach(part => {

                text(

                    part[0],

                    x,
                    y,

                    part[1],

                    26

                );

                x += ctx.measureText(part[0]).width;

            });

        });


        // Editor cursor

        ctx.font = "26px Consolas, monospace";

        const cursorX = ctx.measureText(
            "    <h1>Beyond Code."
        ).width;

        rect(

            535 + cursorX,

            190 + 9 * 31 - 14,

            3,
            29,

            c.purple

        );


        // Minimap

        rect(1700, 170, 200, 610, c.background);

        codeLines.forEach((line, index) => {

            let x = 1720;

            const y = 185 + index * 7;

            line.forEach(part => {

                const width = part[0].length * 3;

                ctx.globalAlpha = 0.65;

                rect(x, y, width, 3, part[1]);

                ctx.globalAlpha = 1;

                x += width + 2;

            });

        });

        rect(1907, 170, 10, 610, c.active);

        rect(1907, 180, 10, 200, c.muted);


        // ========================================
        // BOTTOM TERMINAL
        // ========================================

        rect(425, 790, 1495, 194, c.terminal);

        rect(425, 790, 1495, 2, c.border);

        text(

            "PROBLEMS     OUTPUT     DEBUG CONSOLE     TERMINAL     PORTS",

            455,
            820,

            c.muted,

            20

        );

        text(

            "sabir@workstation",

            460,
            875,

            c.purple,

            22

        );

        text(

            "~/portfolio $",

            710,
            875,

            c.green,

            22

        );

        text(

            "npm run dev",

            920,
            875,

            c.text,

            22

        );

        text(

            "✓ Portfolio initialized successfully.",

            460,
            918,

            c.green,

            22

        );

        text(

            "➜ Developer workspace ready",

            460,
            955,

            c.muted,

            21

        );


        // ========================================
        // STATUS BAR
        // ========================================

        rect(0, 984, 1920, 40, "#6d28d9");

        text(

            "⑂ main     ✓ 0    ⚠ 0",

            25,
            1004,

            "#ffffff",

            20

        );

        text(

            "Ln 10, Col 21     Spaces: 4     UTF-8     HTML",

            1240,
            1004,

            "#ffffff",

            20

        );

    }


    // ========================================
    // LAPTOP SCREEN TEXTURE
    // ========================================

    drawEditor(currentTheme);

    const screenTexture = new THREE.CanvasTexture(
        editorCanvas
    );

    screenTexture.colorSpace = THREE.SRGBColorSpace;

    screenTexture.anisotropy = Math.min(

        8,

        renderer.capabilities.getMaxAnisotropy()

    );

    const screenMaterial = new THREE.MeshBasicMaterial({

        map: screenTexture,

        toneMapped: false

    });

    const screenGeometry = new THREE.PlaneGeometry(

        1.74,

        0.93

    );

    const laptopScreen = new THREE.Mesh(

        screenGeometry,

        screenMaterial

    );

    laptopScreen.position.set(

        0,

        0.53,

        0.036

    );

    laptopLid.add(laptopScreen);


    // ========================================
    // LIGHTING
    // ========================================

    const ambientLight = new THREE.HemisphereLight(

        palette.ambient,

        palette.ground,

        palette.ambientIntensity

    );

    scene.add(ambientLight);


    const sunlight = new THREE.DirectionalLight(

        palette.sunlight,

        palette.sunIntensity

    );

    sunlight.position.set(-3, 6, 4);

    sunlight.castShadow = true;

    sunlight.shadow.mapSize.set(1024, 1024);

    sunlight.shadow.normalBias = 0.015;

    scene.add(sunlight);


    const lampLight = new THREE.PointLight(

        0xd9c6ff,

        palette.lampIntensity,

        5

    );

    lampLight.position.set(1.9, 2.45, -0.35);

    scene.add(lampLight);


    const purpleLight = new THREE.PointLight(

        palette.purple,

        palette.purpleIntensity,

        6

    );

    purpleLight.position.set(-1, 2.4, -1.9);

    scene.add(purpleLight);


    const blueLight = new THREE.PointLight(

        palette.blue,

        palette.blueIntensity,

        5

    );

    blueLight.position.set(2.5, 1.7, 1);

    scene.add(blueLight);


    // ========================================
    // UPDATE ENTIRE 3D THEME
    // ========================================

    function updateSceneTheme(theme) {

        if (!palettes[theme]) return;

        currentTheme = theme;

        palette = palettes[theme];


        // Room background

        scene.background.set(palette.background);

        scene.fog.color.set(palette.background);


        // Update every registered material

        themedMaterials.forEach(item => {

            item.material.color.set(

                palette[item.key]

            );

        });


        // Ambient lighting

        ambientLight.color.set(palette.ambient);

        ambientLight.groundColor.set(palette.ground);

        ambientLight.intensity = palette.ambientIntensity;


        // Sunlight

        sunlight.color.set(palette.sunlight);

        sunlight.intensity = palette.sunIntensity;


        // Purple lighting

        purpleLight.color.set(palette.purple);

        purpleLight.intensity = palette.purpleIntensity;


        // Blue lighting

        blueLight.color.set(palette.blue);

        blueLight.intensity = palette.blueIntensity;


        // Lamp

        lampLight.intensity = palette.lampIntensity;


        // Camera exposure

        renderer.toneMappingExposure = palette.exposure;


        // Update VS Code

        drawEditor(theme);

        screenTexture.needsUpdate = true;


        // Render immediately for the theme transition

        renderer.render(scene, camera);

    }


    // Listen for theme.js

    window.addEventListener("themechange", event => {

        updateSceneTheme(event.detail.theme);

    });


    // ========================================
    // MOUSE MOVEMENT
    // ========================================

    let mouseX = 0;

    let mouseY = 0;

    let currentMouseX = 0;

    let currentMouseY = 0;

    window.addEventListener("pointermove", event => {

        if (
            event.pointerType === "touch" ||
            reducedMotion.matches
        ) return;

        mouseX = (

            event.clientX / window.innerWidth - 0.5

        ) * 2;

        mouseY = (

            event.clientY / window.innerHeight - 0.5

        ) * 2;

    });


    // ========================================
    // SCROLL PROGRESS
    // ========================================

    let scrollProgress = 0;

    function updateScroll() {

        const rect = journey.getBoundingClientRect();

        const totalScroll =

            journey.offsetHeight - stage.offsetHeight;

        scrollProgress = Math.max(

            0,

            Math.min(

                1,

                -rect.top / Math.max(totalScroll, 1)

            )

        );

    }

    window.addEventListener(

        "scroll",

        updateScroll,

        { passive: true }

    );


    // ========================================
    // ANIMATION HELPERS
    // ========================================

    function lerp(start, end, progress) {

        return start + (end - start) * progress;

    }

    function smoothStep(value) {

        value = Math.max(0, Math.min(1, value));

        return value * value * (3 - 2 * value);

    }


    // ========================================
    // RESPONSIVE CANVAS
    // ========================================

    function handleResize() {

        const width = stage.clientWidth;

        const height = stage.clientHeight;

        camera.aspect = width / height;

        camera.updateProjectionMatrix();

        renderer.setPixelRatio(

            Math.min(window.devicePixelRatio, 2)

        );

        renderer.setSize(width, height, false);

        updateScroll();

    }

    window.addEventListener("resize", handleResize);


    // ========================================
    // MAIN ANIMATION
    // ========================================

    function animate() {

        requestAnimationFrame(animate);

        if (

            document.hidden ||

            journey.getBoundingClientRect().bottom < 0

        ) return;


        // Smooth mouse movement

        currentMouseX = lerp(

            currentMouseX,

            reducedMotion.matches ? 0 : mouseX,

            0.05

        );

        currentMouseY = lerp(

            currentMouseY,

            reducedMotion.matches ? 0 : mouseY,

            0.05

        );


        const mobile = window.innerWidth < 768;

        const progress = scrollProgress;


        // ========================================
        // LAPTOP OPENING
        // ========================================

        const opening = smoothStep(

            progress / 0.42

        );

        laptopLid.rotation.x = lerp(

            Math.PI / 2,

            -0.08,

            opening

        );


        // ========================================
        // CAMERA MOVEMENT
        // ========================================

        const cameraProgress = smoothStep(

            (progress - 0.04) / 0.64

        );

        const zoomProgress = smoothStep(

            (progress - 0.72) / 0.19

        );

        const screenDistance = Math.max(

            1.48,

            2.48 / camera.aspect

        );

        const targetZ = -0.5 + screenDistance;

        const cameraZ = lerp(

            mobile ? 6.8 : 5.1,

            targetZ,

            cameraProgress

        );

        camera.position.x =

            lerp(

                mobile ? 1.5 : 2.2,

                0,

                cameraProgress

            )

            +

            currentMouseX * 0.15 * (1 - cameraProgress);

        camera.position.y =

            lerp(

                mobile ? 3.5 : 3.05,

                1.96,

                cameraProgress

            )

            +

            currentMouseY * 0.1 * (1 - cameraProgress);

        camera.position.z = lerp(

            cameraZ,

            -0.15,

            zoomProgress

        );

        camera.lookAt(

            lerp(

                mobile ? 0 : -1.15,

                0,

                cameraProgress

            ),

            lerp(

                1.65,

                1.96,

                cameraProgress

            ),

            -0.5

        );


        // ========================================
        // HERO FADE OUT
        // ========================================

        const heroOpacity = 1 - smoothStep(

            progress / 0.20

        );

        hero.style.opacity = heroOpacity;

        hero.style.transform =

            `translateY(${-progress * 120}px)`;

        hero.inert = heroOpacity < 0.1;

        indicator.style.opacity = heroOpacity;

        stage.style.setProperty(

            "--overlay-opacity",

            heroOpacity

        );


        // ========================================
        // TERMINAL FADE IN
        // ========================================

        const terminalOpacity = smoothStep(

            (progress - 0.73) / 0.17

        );

        terminal.style.opacity = terminalOpacity;

        terminal.style.visibility =

            terminalOpacity > 0
                ? "visible"
                : "hidden";

        terminal.inert = terminalOpacity < 0.9;


        // ========================================
        // RENDER
        // ========================================

        renderer.render(scene, camera);

    }


    // ========================================
    // INITIALIZE
    // ========================================

// ==========================================
// INITIALIZE WORKSTATION
// ==========================================

document.body.classList.add("three-ready");

handleResize();


// Restore scroll after Three.js updates page height

requestAnimationFrame(() => {

    restorePortfolioScroll();

    updateScroll();

    animate();

});

}


// ========================================
// START WORKSTATION
// ========================================

initializeWorkstation().catch(error => {

    console.error(

        "Unable to initialize the 3D workstation.",

        error

    );

    document.body.classList.remove("three-ready");

});