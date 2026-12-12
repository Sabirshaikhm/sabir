// ==========================================
// SABIR.DEV — PROJECT WORKSTATION
// ==========================================


// ==========================================
// PROJECT DATABASE
// ==========================================

const showcaseProjects = [

    {

        id: "notpacks",

        title: "NotPacks",

        url: "https://notpacks.vercel.app/",

        preview: "./previews/notpacks.vercel.app_.png",

        icon: "N",

        color: "#8b5cf6"

    },

    {

        id: "layout",

        title: "Layout Analyzer",

        url: "https://laynot.vercel.app/",

        preview: "./previews/laynot.vercel.app_.png",

        icon: "L",

        color: "#527cf5"

    }

];


// ==========================================
// MONITOR SETTINGS
// ==========================================

const monitorSettings = {

    visibilityThreshold: 0.30,

    startupDuration: 3400,

    preloadDistance: "350px"

};


// ==========================================
// ELEMENTS
// ==========================================

const monitor = document.querySelector(
    ".desktop-monitor"
);

const monitorDisplay = document.querySelector(
    ".monitor-display"
);

const browser = document.querySelector(
    ".project-browser"
);

const tabsContainer = document.getElementById(
    "browser-tabs"
);

const previewContainer = document.getElementById(
    "browser-content"
);

const browserUrl = document.getElementById(
    "browser-url"
);

const currentCounter = document.getElementById(
    "current-project"
);

const totalCounter = document.getElementById(
    "total-projects"
);


// ==========================================
// APPLICATION STATE
// ==========================================

let activeProject = -1;

let monitorStarted = false;

let monitorPowered = false;

let canLoadImages = false;

let startupTimer = null;

let startupObserver = null;

let preloadObserver = null;

const tabs = [];

const panels = [];

const scrollPositions = [];

const loadedProjects = new Set();

const reducedMotion = window.matchMedia(

    "(prefers-reduced-motion: reduce)"

);


// ==========================================
// FORMAT COUNTER
// ==========================================

function formatNumber(number) {

    return String(number).padStart(2, "0");

}


// ==========================================
// VALIDATE WEBSITE URL
// ==========================================

function validWebsite(url) {

    try {

        const parsed = new URL(url);

        return (

            parsed.protocol === "https:" ||

            parsed.protocol === "http:"

        );

    } catch {

        return false;

    }

}


// ==========================================
// CREATE BROWSER TAB
// ==========================================

function createTab(project, index) {

    const tab = document.createElement("button");

    tab.type = "button";

    tab.className = "project-tab";

    tab.id = `project-tab-${index}`;

    tab.title = project.title;

    tab.setAttribute("role", "tab");

    tab.setAttribute("aria-selected", "false");

    tab.setAttribute(

        "aria-controls",

        `project-panel-${index}`

    );

    tab.tabIndex = -1;


    // ======================================
    // PROJECT ICON
    // ======================================

    const icon = document.createElement("span");

    icon.className = "tab-favicon";

    icon.textContent = (

        project.icon ||

        project.title.charAt(0)

    ).toUpperCase();

    icon.setAttribute("aria-hidden", "true");

    if (/^#[0-9a-f]{6}$/i.test(project.color || "")) {

        icon.style.setProperty(

            "--tab-color",

            project.color

        );

    }


    // ======================================
    // PROJECT NAME
    // ======================================

    const title = document.createElement("span");

    title.className = "tab-title";

    title.textContent = project.title;


    // ======================================
    // DECORATIVE CLOSE BUTTON
    // ======================================

    const close = document.createElement("span");

    close.className = "tab-close";

    close.textContent = "×";

    close.setAttribute("aria-hidden", "true");


    tab.append(icon, title, close);


    // ======================================
    // TAB CLICK
    // ======================================

    tab.addEventListener("click", () => {

        switchProject(index);

    });


    // ======================================
    // KEYBOARD SUPPORT
    // ======================================

    tab.addEventListener("keydown", event => {

        let nextIndex = index;

        if (event.key === "ArrowRight") {

            nextIndex = (index + 1) % tabs.length;

        } else if (event.key === "ArrowLeft") {

            nextIndex =

                (index - 1 + tabs.length) % tabs.length;

        } else if (event.key === "Home") {

            nextIndex = 0;

        } else if (event.key === "End") {

            nextIndex = tabs.length - 1;

        } else {

            return;

        }

        event.preventDefault();

        switchProject(nextIndex);

        tabs[nextIndex].focus({

            preventScroll: true

        });

    });


    tabsContainer.appendChild(tab);

    tabs.push(tab);

}


// ==========================================
// CREATE SCROLLABLE PROJECT PANEL
// ==========================================

function createPanel(project, index) {

    const panel = document.createElement("div");

    panel.className = "project-preview";

    panel.id = `project-panel-${index}`;

    panel.setAttribute("role", "tabpanel");

    panel.setAttribute(

        "aria-labelledby",

        `project-tab-${index}`

    );

    panel.hidden = true;

    panel.tabIndex = 0;


    // REMEMBER SCROLL POSITION

    panel.addEventListener(

        "scroll",

        () => {

            if (!panel.hidden) {

                scrollPositions[index] = panel.scrollTop;

            }

        },

        {

            passive: true

        }

    );


    previewContainer.appendChild(panel);

    panels.push(panel);

    scrollPositions.push(0);

}


// ==========================================
// LOAD CLICKABLE SCREENSHOT
// ==========================================

function loadScreenshot(index) {

    if (loadedProjects.has(index)) return;

    const project = showcaseProjects[index];

    const panel = panels[index];

    if (!project || !panel) return;

    if (!validWebsite(project.url)) return;

    loadedProjects.add(index);


    // ======================================
    // LOADING MESSAGE
    // ======================================

    const loading = document.createElement("div");

    loading.className = "preview-message";

    loading.setAttribute("role", "status");

    loading.textContent = "Loading project preview...";

    panel.replaceChildren(loading);


    // ======================================
    // CLICKABLE WEBSITE LINK
    // ======================================

    const websiteLink = document.createElement("a");

    websiteLink.className = "project-screenshot-link";

    websiteLink.href = project.url;

    websiteLink.target = "_blank";

    websiteLink.rel = "noopener noreferrer";

    websiteLink.setAttribute(

        "aria-label",

        `Visit ${project.title} website in a new tab`

    );


    // ======================================
    // CREATE SCREENSHOT
    // ======================================

    const image = new Image();

    image.alt = `${project.title} website preview`;

    image.draggable = false;

    image.decoding = "async";


    // ======================================
    // SCREENSHOT LOADED
    // ======================================

    image.addEventListener("load", () => {

        websiteLink.appendChild(image);

        panel.replaceChildren(websiteLink);

        if (!panel.hidden) {

            panel.scrollTop =

                scrollPositions[index] || 0;

        }

    });


    // ======================================
    // SCREENSHOT ERROR
    // ======================================

    image.addEventListener("error", () => {

        const error = document.createElement("div");

        error.className = "preview-message";

        const heading = document.createElement("strong");

        heading.textContent = project.title;

        const description = document.createElement("p");

        description.textContent = "Open Website ↗";

        error.append(heading, description);

        websiteLink.appendChild(error);

        panel.replaceChildren(websiteLink);

        loadedProjects.delete(index);

        console.warn(

            "Screenshot not found:",

            project.preview

        );

    });


    // START LOADING

    image.src = project.preview;

}


// ==========================================
// KEEP SELECTED TAB VISIBLE
// ==========================================

function revealActiveTab(tab) {

    const containerRect =

        tabsContainer.getBoundingClientRect();

    const tabRect = tab.getBoundingClientRect();


    if (tabRect.left < containerRect.left) {

        tabsContainer.scrollLeft -=

            containerRect.left - tabRect.left;

    }


    if (tabRect.right > containerRect.right) {

        tabsContainer.scrollLeft +=

            tabRect.right - containerRect.right;

    }

}


// ==========================================
// SWITCH PROJECT
// ==========================================

function switchProject(index) {

    const project = showcaseProjects[index];

    if (!project) return;


    // SAVE PREVIOUS SCROLL POSITION

    if (activeProject >= 0) {

        scrollPositions[activeProject] =

            panels[activeProject].scrollTop;

    }


    // UPDATE TABS

    tabs.forEach((tab, tabIndex) => {

        const selected = tabIndex === index;

        tab.classList.toggle("active", selected);

        tab.setAttribute(

            "aria-selected",

            String(selected)

        );

        tab.tabIndex = selected ? 0 : -1;

    });


    // UPDATE PROJECT PANELS

    panels.forEach((panel, panelIndex) => {

        panel.hidden = panelIndex !== index;

    });


    activeProject = index;


    // UPDATE ADDRESS BAR

    browserUrl.textContent = new URL(

        project.url

    ).hostname;


    // UPDATE PROJECT COUNTERS

    currentCounter.textContent = formatNumber(

        index + 1

    );

    totalCounter.textContent = formatNumber(

        showcaseProjects.length

    );


    // LOAD SCREENSHOT WHEN NEEDED

    if (canLoadImages) {

        loadScreenshot(index);

    }


    // RESTORE PREVIOUS SCROLL POSITION

    panels[index].scrollTop =

        scrollPositions[index] || 0;


    revealActiveTab(tabs[index]);

}


// ==========================================
// PRELOAD SCREENSHOT NEAR MONITOR
// ==========================================

function initializeImagePreloading() {

    if (!("IntersectionObserver" in window)) {

        canLoadImages = true;

        loadScreenshot(activeProject);

        return;

    }


    preloadObserver = new IntersectionObserver(

        entries => {

            if (entries[0].isIntersecting) {

                canLoadImages = true;

                loadScreenshot(activeProject);

                preloadObserver.disconnect();

            }

        },

        {

            rootMargin: monitorSettings.preloadDistance

        }

    );


    preloadObserver.observe(monitorDisplay);

}


// ==========================================
// TURN MONITOR ON
// ==========================================

function turnMonitorOn() {

    if (monitorPowered) return;

    monitorStarted = true;

    monitorPowered = true;

    canLoadImages = true;


    clearTimeout(startupTimer);

    startupObserver?.disconnect();

    preloadObserver?.disconnect();


    // Ensure screenshot is loading

    loadScreenshot(activeProject);


    // Update power indicator

    monitor.classList.add("powered");


    // Remove startup screen

    monitorDisplay.classList.remove(

        "monitor-off",

        "monitor-booting"

    );


    // Display browser

    monitorDisplay.classList.add("monitor-on");


    // Enable visitor interaction

    browser.inert = false;

}


// ==========================================
// START MONITOR POWER SEQUENCE
// ==========================================

function startMonitor() {

    if (monitorStarted) return;

    monitorStarted = true;

    startupObserver?.disconnect();


    // Begin screenshot loading

    canLoadImages = true;

    loadScreenshot(activeProject);


    // Turn on power light

    monitor.classList.add("powered");


    // Start five subtle flickers

    monitorDisplay.classList.add(

        "monitor-booting"

    );


    // Finish monitor startup

    startupTimer = setTimeout(

        turnMonitorOn,

        monitorSettings.startupDuration

    );

}


// ==========================================
// MONITOR VISIBILITY DETECTION
// ==========================================

// ==========================================
// MONITOR VIEWPORT DETECTION
// ==========================================

function initializeMonitorStartup() {

    if (

        reducedMotion.matches ||

        !("IntersectionObserver" in window)

    ) {

        turnMonitorOn();

        return;

    }

    browser.inert = true;


    // ======================================
    // CREATE VIEWPORT OBSERVER
    // ======================================

    function createStartupObserver() {

        if (monitorStarted || monitorPowered) return;

        startupObserver?.disconnect();


        // Trigger when the monitor reaches
        // 30% of the viewport from the bottom.

        const triggerDistance = Math.round(

            window.innerHeight *

            monitorSettings.visibilityThreshold

        );


        startupObserver = new IntersectionObserver(

            entries => {

                entries.forEach(entry => {

                    if (

                        entry.isIntersecting &&

                        !monitorStarted

                    ) {

                        startMonitor();

                    }

                });

            },

            {

                root: null,

                rootMargin:
                    `0px 0px -${triggerDistance}px 0px`,

                threshold: 0

            }

        );


        startupObserver.observe(monitorDisplay);

    }


    // INITIALIZE OBSERVER

    createStartupObserver();


    // UPDATE WHEN SCREEN SIZE CHANGES

    window.addEventListener(

        "resize",

        createStartupObserver,

        { passive: true }

    );


    // ACCESSIBILITY

    reducedMotion.addEventListener("change", event => {

        if (event.matches) {

            turnMonitorOn();

        }

    });

}

// ==========================================
// ADD ADDITIONAL PROJECTS
// ==========================================

function addShowcaseProject(project) {

    if (

        !project ||

        typeof project.title !== "string" ||

        !project.title.trim() ||

        !project.preview ||

        !validWebsite(project.url)

    ) {

        return;

    }


    // CHECK DUPLICATES

    const duplicate = showcaseProjects.some(

        item =>

            item.url === project.url ||

            (

                project.id &&

                item.id === project.id

            )

    );

    if (duplicate) return;


    // VALIDATE PREVIEW URL

    try {

        const previewUrl = new URL(

            project.preview,

            document.baseURI

        );

        if (

            !["https:", "http:"].includes(

                previewUrl.protocol

            )

        ) return;

    } catch {

        return;

    }


    // ADD PROJECT

    const index = showcaseProjects.length;

    showcaseProjects.push(project);

    createTab(project, index);

    createPanel(project, index);


    // UPDATE COUNTER

    totalCounter.textContent = formatNumber(

        showcaseProjects.length

    );

}


// ==========================================
// FUTURE ADMIN DASHBOARD CONNECTION
// ==========================================

async function loadAdminProjects() {

    try {

        const response = await fetch(

            "/api/projects",

            {

                cache: "no-store"

            }

        );

        if (!response.ok) return;

        const contentType = response.headers.get(

            "content-type"

        );

        if (!contentType?.includes("application/json")) {

            return;

        }

        const projects = await response.json();

        if (!Array.isArray(projects)) return;


        projects.forEach(project => {

            if (project.published === false) return;

            addShowcaseProject(project);

        });

    } catch (error) {

        console.warn(

            "Additional projects could not be loaded.",

            error

        );

    }

}


// ==========================================
// INITIALIZE PROJECT SHOWCASE
// ==========================================

function initializeShowcase() {

    if (

        !monitor ||

        !monitorDisplay ||

        !browser ||

        !tabsContainer ||

        !previewContainer ||

        !browserUrl ||

        !currentCounter ||

        !totalCounter

    ) {

        console.warn("Project monitor elements missing.");

        return;

    }


    // CREATE ALL PROJECT TABS

    showcaseProjects.forEach((project, index) => {

        createTab(project, index);

        createPanel(project, index);

    });


    // SELECT FIRST PROJECT

    switchProject(0);


    // PRELOAD WHEN NEAR VIEWPORT

    initializeImagePreloading();


    // MONITOR POWER ANIMATION

    initializeMonitorStartup();


    // ENABLE AFTER ADMIN DASHBOARD IS CREATED

    // loadAdminProjects();

}


// ==========================================
// START APPLICATION
// ==========================================

initializeShowcase();