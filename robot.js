// ==========================================
// SABIR.DEV — ROBOTICS LAB
// ==========================================


// ==========================================
// TECHNOLOGY DATABASE
// ==========================================

const robotSkills = [

    {

        name: "Python",

        icon: "python/python-original.svg",

        fallback: "Py",

        orbit: "inner"

    },

    {

        name: "JavaScript",

        icon: "javascript/javascript-original.svg",

        fallback: "JS",

        orbit: "inner"

    },

    {

        name: "C++",

        icon: "cplusplus/cplusplus-original.svg",

        fallback: "C++",

        orbit: "inner"

    },

    {

        name: "Java",

        icon: "java/java-original.svg",

        fallback: "J",

        orbit: "inner"

    },

    {

        name: "HTML5",

        icon: "html5/html5-original.svg",

        fallback: "HTML",

        orbit: "outer"

    },

    {

        name: "CSS3",

        icon: "css3/css3-original.svg",

        fallback: "CSS",

        orbit: "outer"

    },

    {

        name: "Tailwind",

        icon: "tailwindcss/tailwindcss-original.svg",

        fallback: "TW",

        orbit: "outer"

    },

    {

        name: "Git",

        icon: "git/git-original.svg",

        fallback: "Git",

        orbit: "outer"

    },

    {

        name: "Supabase",

        icon: "supabase/supabase-original.svg",

        fallback: "SB",

        orbit: "outer"

    },

    {

        name: "ML",

        icon: null,

        fallback: "ML",

        orbit: "outer"

    }

];


// ==========================================
// SETTINGS
// ==========================================

const robotSettings = {

    innerRadius: 23.5,

    outerRadius: 40.5,

    activationThreshold: 0.15,

    reactorActivation: 5400,

    constructionDuration: 6500

};


// ==========================================
// ELEMENTS
// ==========================================

const laboratory = document.getElementById(
    "robot-laboratory"
);

const innerOrbit = document.getElementById(
    "inner-orbit"
);

const outerOrbit = document.getElementById(
    "outer-orbit"
);

const codingStatus = document.getElementById(
    "coding-status"
);

const svgBuildStatus = document.getElementById(
    "svg-build-status"
);


// ==========================================
// APPLICATION STATE
// ==========================================

let robotStarted = false;

let laboratoryVisible = false;

const robotReducedMotion = window.matchMedia(

    "(prefers-reduced-motion: reduce)"

);

const sequenceTimers = [];


// ==========================================
// CREATE SKILL ICON
// ==========================================

function createSkillIcon(skill) {

    const item = document.createElement("div");

    item.className = "orbit-item";

    const content = document.createElement("div");

    content.className = "orbit-content";


    // ======================================
    // FALLBACK ICON
    // ======================================

    function createFallback() {

        const fallback = document.createElement("div");

        fallback.className = "skill-logo-fallback";

        fallback.textContent = skill.fallback;

        fallback.setAttribute("aria-hidden", "true");

        return fallback;

    }


    // ======================================
    // TECHNOLOGY LOGO
    // ======================================

    if (skill.icon) {

        const image = document.createElement("img");

        image.className = "skill-logo";

        image.alt = "";

        image.loading = "lazy";

        image.decoding = "async";

        image.draggable = false;

        image.addEventListener("error", () => {

            image.replaceWith(createFallback());

        });

        image.src =

            "https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/"

            + skill.icon;

        content.appendChild(image);

    } else {

        content.appendChild(createFallback());

    }


    // ======================================
    // SKILL NAME
    // ======================================

    const label = document.createElement("span");

    label.textContent = skill.name;

    if (skill.name === "ML") {

        label.setAttribute(

            "aria-label",

            "Machine Learning"

        );

        item.title = "Machine Learning";

    } else {

        item.title = skill.name;

    }

    content.appendChild(label);

    item.appendChild(content);

    return item;

}


// ==========================================
// POSITION SKILLS AROUND REACTOR
// ==========================================

function createOrbit(container, skills, radius) {

    container.replaceChildren();

    if (!skills.length) return;

    const angleStep =

        (Math.PI * 2) / skills.length;


    skills.forEach((skill, index) => {

        const item = createSkillIcon(skill);


        // Start at the top of the orbit

        const angle =

            index * angleStep - Math.PI / 2;


        // Calculate circular position

        const x =

            50 + Math.cos(angle) * radius;

        const y =

            50 + Math.sin(angle) * radius;


        item.style.left = `${x}%`;

        item.style.top = `${y}%`;


        container.appendChild(item);

    });

}


// ==========================================
// GENERATE ALL SKILLS
// ==========================================

function generateRobotSkills() {

    const innerSkills = robotSkills.filter(

        skill => skill.orbit === "inner"

    );

    const outerSkills = robotSkills.filter(

        skill => skill.orbit === "outer"

    );


    createOrbit(

        innerOrbit,

        innerSkills,

        robotSettings.innerRadius

    );


    createOrbit(

        outerOrbit,

        outerSkills,

        robotSettings.outerRadius

    );

}


// ==========================================
// UPDATE COMPUTER STATUS
// ==========================================

function updateCodingStatus(status, computerText) {

    if (codingStatus) {

        codingStatus.textContent = status;

    }

    if (svgBuildStatus) {

        svgBuildStatus.textContent = computerText;

    }

}


// ==========================================
// SEQUENCE TIMER
// ==========================================

function scheduleRobotAction(callback, delay) {

    const timer = setTimeout(callback, delay);

    sequenceTimers.push(timer);

}


// ==========================================
// ACTIVATE ROBOT IMMEDIATELY
// ==========================================

function showCompletedRobot() {

    robotStarted = true;


    sequenceTimers.forEach(timer => {

        clearTimeout(timer);

    });


    laboratory.classList.remove(

        "lab-ready",

        "lab-running"

    );

    laboratory.classList.add("lab-active");


    updateCodingStatus(

        "SYSTEM ONLINE",

        "> BUILD SUCCESSFUL"

    );

}


// ==========================================
// ROBOT CONSTRUCTION SEQUENCE
// ==========================================

function startRobotConstruction() {

    if (robotStarted) return;

    robotStarted = true;


    // ACCESSIBILITY

    if (robotReducedMotion.matches) {

        showCompletedRobot();

        return;

    }


    // START STICKMAN CODING

    laboratory.classList.add("lab-running");


    updateCodingStatus(

        "WRITING CODE...",

        "> INITIALIZING"

    );


    // ======================================
    // STAGE 1 — ROBOT LEGS
    // ======================================

    scheduleRobotAction(() => {

        updateCodingStatus(

            "ASSEMBLING FRAME...",

            "> BUILD FRAME"

        );

    }, 700);


    // ======================================
    // STAGE 2 — ROBOT BODY
    // ======================================

    scheduleRobotAction(() => {

        updateCodingStatus(

            "BUILDING ROBOT...",

            "> BUILD BODY"

        );

    }, 1800);


    // ======================================
    // STAGE 3 — ROBOT HEAD
    // ======================================

    scheduleRobotAction(() => {

        updateCodingStatus(

            "CONNECTING MODULES...",

            "> CONNECT MODULES"

        );

    }, 3000);


    // ======================================
    // STAGE 4 — INTRODUCTION
    // ======================================

    scheduleRobotAction(() => {

        updateCodingStatus(

            "LOADING IDENTITY...",

            "> LOAD IDENTITY"

        );

    }, 4200);


    // ======================================
    // STAGE 5 — ENERGY REACTOR
    // ======================================

    scheduleRobotAction(() => {

        updateCodingStatus(

            "INSTALLING SKILLS...",

            "> LOAD SKILLS"

        );

        laboratory.classList.add("lab-active");

    }, robotSettings.reactorActivation);


    // ======================================
    // STAGE 6 — COMPLETE
    // ======================================

    scheduleRobotAction(() => {

        updateCodingStatus(

            "SYSTEM ONLINE",

            "> BUILD SUCCESSFUL"

        );

    }, robotSettings.constructionDuration);

}


// ==========================================
// PERFORMANCE CONTROL
// ==========================================

function updateRobotPerformance() {

    const shouldPause =

        !laboratoryVisible ||

        document.hidden;

    laboratory.classList.toggle(

        "lab-paused",

        shouldPause

    );

}


// ==========================================
// VIEWPORT DETECTION
// ==========================================

function initializeRobotObserver() {

    if (!("IntersectionObserver" in window)) {

        laboratoryVisible = true;

        showCompletedRobot();

        return;

    }


    const observer = new IntersectionObserver(

        entries => {

            entries.forEach(entry => {

                laboratoryVisible = entry.isIntersecting;


                if (

                    entry.isIntersecting &&

                    entry.intersectionRatio >=

                    robotSettings.activationThreshold

                ) {

                    startRobotConstruction();

                }


                updateRobotPerformance();

            });

        },

        {

            threshold: [

                0,

                robotSettings.activationThreshold

            ]

        }

    );


    observer.observe(laboratory);

}


// ==========================================
// PAUSE WHEN BROWSER TAB IS HIDDEN
// ==========================================

document.addEventListener(

    "visibilitychange",

    () => {

        if (laboratory) {

            updateRobotPerformance();

        }

    }

);


// ==========================================
// REDUCED MOTION SUPPORT
// ==========================================

robotReducedMotion.addEventListener(

    "change",

    event => {

        if (event.matches && laboratory) {

            showCompletedRobot();

        }

    }

);


// ==========================================
// FUTURE ADMIN SKILL CONNECTION
// ==========================================

function updateRobotSkills(newSkills) {

    if (!Array.isArray(newSkills)) return;

    const validSkills = newSkills.filter(skill => {

        return (

            typeof skill.name === "string" &&

            skill.name.trim() &&

            ["inner", "outer"].includes(skill.orbit)

        );

    });

    if (!validSkills.length) return;

    robotSkills.splice(

        0,

        robotSkills.length,

        ...validSkills

    );

    generateRobotSkills();

}


// ==========================================
// INITIALIZE LAB
// ==========================================

function initializeRobotLab() {

    if (

        !laboratory ||

        !innerOrbit ||

        !outerOrbit

    ) return;


    // CREATE TECHNOLOGY LOGOS

    generateRobotSkills();


    // ACCESSIBILITY

    if (robotReducedMotion.matches) {

        showCompletedRobot();

        return;

    }


    // PREPARE CONSTRUCTION ANIMATION

    laboratory.classList.add("lab-ready");


    // START VIEWPORT OBSERVER

    initializeRobotObserver();

}


// ==========================================
// START
// ==========================================

initializeRobotLab();