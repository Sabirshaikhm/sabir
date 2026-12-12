// ==========================================
// SABIR.DEV — STICKMAN CONTACT SYSTEM
// ==========================================


// ==========================================
// ELEMENTS
// ==========================================

const workstation = document.querySelector(
    ".coder-workstation"
);

const originalSVG = document.querySelector(
    ".coder-svg"
);

const stickman = document.querySelector(
    ".coder-svg .stickman"
);

const contactCards = document.querySelectorAll(
    ".contact-card"
);

const connectionMessage = document.getElementById(
    "connection-message"
);

const connectionStatus = document.querySelector(
    ".connection-status"
);

const codingStatus = document.getElementById(
    "coding-status"
);

const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
);


// ==========================================
// ANIMATION SETTINGS
// ==========================================

const settings = {

    cameraDuration: 550,

    standingDuration: 550,

    walkingDuration: 1250,

    pressingDuration: 350,

    buttonHoldDuration: 250,

    returningDuration: 1200,

    sittingDuration: 550,

    finalDelay: 200

};


// ==========================================
// STATE
// ==========================================

let busy = false;

let animationID = 0;

let walker = null;

let walkerSVG = null;

let originalParent = null;

let originalNextSibling = null;

let savedCharacter = null;

let previousCodingStatus = "";

let selectedCard = null;

let originalScroll = 0;

let characterParts = null;

const SVG_NS = "http://www.w3.org/2000/svg";


// ==========================================
// HELPER FUNCTIONS
// ==========================================

function lerp(start, end, progress) {

    return start + (end - start) * progress;

}


function ease(progress) {

    return progress * progress * (3 - 2 * progress);

}


function wait(milliseconds) {

    return new Promise(resolve => {

        setTimeout(resolve, milliseconds);

    });

}


function clamp(value, min, max) {

    return Math.min(

        max,

        Math.max(min, value)

    );

}


function setStatus(message) {

    if (connectionMessage) {

        connectionMessage.textContent = message;

    }

}


// ==========================================
// REQUEST ANIMATION FRAME ENGINE
// ==========================================

function animate(duration, callback) {

    const currentID = animationID;

    return new Promise(resolve => {

        const start = performance.now();

        function frame(time) {

            if (currentID !== animationID) {

                resolve(false);

                return;

            }

            const progress = clamp(

                (time - start) / duration,

                0,

                1

            );

            callback(progress);

            if (progress < 1) {

                requestAnimationFrame(frame);

            } else {

                resolve(true);

            }

        }

        requestAnimationFrame(frame);

    });

}


// ==========================================
// SCROLL HELPERS
// ==========================================

function getScrollTarget(element) {

    const rect = element.getBoundingClientRect();

    const top =

        window.scrollY +

        rect.top -

        (window.innerHeight - rect.height) / 2;

    const maxScroll = Math.max(

        0,

        document.documentElement.scrollHeight -

        window.innerHeight

    );

    return clamp(top, 0, maxScroll);

}


async function moveCamera(target, duration) {

    const start = window.scrollY;

    return animate(duration, progress => {

        window.scrollTo({

            top: lerp(start, target, ease(progress)),

            behavior: "instant"

        });

    });

}


// ==========================================
// GET ORIGINAL CHARACTER POSITION
// ==========================================

function getWorkstationPosition() {

    const matrix = originalSVG.getScreenCTM();

    if (!matrix) return null;

    return {

        x: matrix.a * 151 + matrix.e,

        y: matrix.d * 394 + matrix.f,

        scale: matrix.a

    };

}


// ==========================================
// CREATE TEMPORARY CHARACTER LAYER
// ==========================================

function createWalkingLayer() {

    if (!stickman || !originalSVG) return false;


    // Save original location

    originalParent = stickman.parentNode;

    originalNextSibling = stickman.nextSibling;


    // Save original SVG geometry

    savedCharacter = stickman.cloneNode(true);


    // Create temporary animation layer

    walker = document.createElement("div");

    walker.className = "contact-walker";

    walker.setAttribute("aria-hidden", "true");


    walkerSVG = document.createElementNS(

        SVG_NS,

        "svg"

    );

    walkerSVG.setAttribute(

        "viewBox",

        "0 0 500 440"

    );


    // Move existing stickman into animation layer

    walkerSVG.appendChild(stickman);

    walker.appendChild(walkerSVG);

    document.body.appendChild(walker);


    // Get existing body parts

    const mainPaths = stickman.querySelectorAll(

        ":scope > path"

    );


    characterParts = {

        body: mainPaths[0],

        rightLeg: mainPaths[1],

        leftLeg: mainPaths[2],

        leftArm: stickman.querySelector(

            ".typing-arm-left path"

        ),

        rightArm: stickman.querySelector(

            ".typing-arm-right path"

        ),

        leftHand: stickman.querySelector(

            ".typing-arm-left circle"

        ),

        rightHand: stickman.querySelector(

            ".typing-arm-right circle"

        ),

        head: stickman.querySelector(

            ".stickman-head"

        )

    };


    return Boolean(

        characterParts.body &&

        characterParts.leftLeg &&

        characterParts.rightLeg &&

        characterParts.leftArm &&

        characterParts.rightArm

    );

}


// ==========================================
// POSITION CHARACTER
// ==========================================

function positionCharacter(

    x,

    y,

    scale,

    direction = 1

) {

    if (!walker) return;

    walker.style.transform =

        `translate3d(${x}px, ${y}px, 0)
         scale(${scale * direction}, ${scale})
         translate(-151px, -394px)`;

}


// ==========================================
// POSITION HANDS
// ==========================================

function moveHand(hand, x, y) {

    if (!hand) return;

    hand.setAttribute("cx", x);

    hand.setAttribute("cy", y);

}


// ==========================================
// STAND UP AND SIT DOWN
// ==========================================

function standPose(progress) {

    const t = ease(progress);

    const parts = characterParts;

    const hipX = lerp(144, 151, t);

    const hipY = lerp(286, 280, t);


    stickman.removeAttribute("transform");


    // BODY

    parts.body.setAttribute(

        "d",

        `M151 159

         Q${lerp(128,151,t)} 212

         ${hipX} ${hipY}`

    );


    // LEFT LEG

    parts.leftLeg.setAttribute(

        "d",

        `M${hipX} ${hipY}

         L${lerp(177,126,t)}
          ${lerp(325,340,t)}

         L${lerp(163,115,t)}
          ${lerp(388,394,t)}

         L${lerp(185,132,t)}
          ${lerp(388,394,t)}`

    );


    // RIGHT LEG

    parts.rightLeg.setAttribute(

        "d",

        `M${hipX} ${hipY}

         L${lerp(214,176,t)}
          ${lerp(296,340,t)}

         L${lerp(229,187,t)}
          ${lerp(381,394,t)}

         L${lerp(253,205,t)}
          ${lerp(381,394,t)}`

    );


    // LEFT ARM

    const leftX = lerp(260,104,t);

    const leftY = lerp(252,280,t);


    parts.leftArm.setAttribute(

        "d",

        `M${lerp(145,151,t)} 186

         L${lerp(182,112,t)}
          ${lerp(230,232,t)}

         L${leftX} ${leftY}`

    );


    // RIGHT ARM

    const rightX = lerp(287,198,t);

    const rightY = lerp(248,280,t);


    parts.rightArm.setAttribute(

        "d",

        `M${lerp(145,151,t)} 190

         L${lerp(206,190,t)}
          ${lerp(211,232,t)}

         L${rightX} ${rightY}`

    );


    moveHand(parts.leftHand, leftX, leftY);

    moveHand(parts.rightHand, rightX, rightY);

}


// ==========================================
// WALKING POSE
// ==========================================

function walkingPose(progress, steps = 5) {

    const parts = characterParts;

    const cycle = progress * Math.PI * 2 * steps;

    const swing = Math.sin(cycle);

    const lift = Math.cos(cycle);


    const leftFootX = 151 + swing * 42;

    const rightFootX = 151 - swing * 42;


    const leftFootY =

        394 - Math.max(0, lift) * 22;

    const rightFootY =

        394 - Math.max(0, -lift) * 22;


    const bounce = Math.abs(swing) * 5;


    stickman.setAttribute(

        "transform",

        `translate(0 ${-bounce})`

    );


    // BODY

    parts.body.setAttribute(

        "d",

        "M151 159L151 280"

    );


    // LEFT LEG

    parts.leftLeg.setAttribute(

        "d",

        `M151 280

         L${161 + swing * 18} 337

         L${leftFootX} ${leftFootY}

         L${leftFootX + 18} ${leftFootY}`

    );


    // RIGHT LEG

    parts.rightLeg.setAttribute(

        "d",

        `M151 280

         L${161 - swing * 18} 337

         L${rightFootX} ${rightFootY}

         L${rightFootX + 18} ${rightFootY}`

    );


    // LEFT ARM

    const leftX = 151 - swing * 52;

    parts.leftArm.setAttribute(

        "d",

        `M151 185

         L${145 - swing * 25} 230

         L${leftX} 272`

    );


    // RIGHT ARM

    const rightX = 151 + swing * 52;

    parts.rightArm.setAttribute(

        "d",

        `M151 185

         L${157 + swing * 25} 230

         L${rightX} 272`

    );


    moveHand(parts.leftHand, leftX, 272);

    moveHand(parts.rightHand, rightX, 272);

}


// ==========================================
// GET CONTACT BUTTON TARGET
// ==========================================

function getButtonTarget(card) {

    const icon = card.querySelector(".contact-icon");

    const rect = icon.getBoundingClientRect();

    const iconX = rect.left + rect.width / 2;

    const iconY = rect.top + rect.height / 2;


    const mobile = window.innerWidth <= 750;

    const scale = mobile ? 0.34 : 0.46;


    // Stand to the right on narrow screens

    const direction = iconX < 110 ? -1 : 1;


    return {

        x: iconX - direction * 115 * scale,

        y: iconY + 190 * scale,

        iconX,

        iconY,

        scale,

        direction

    };

}


// ==========================================
// WALK TO SELECTED BUTTON
// ==========================================

async function walkToButton(card) {

    const start = getWorkstationPosition();

    if (!start) return false;

    const scrollStart = window.scrollY;

    const scrollTarget = getScrollTarget(card);

    const initialTarget = getButtonTarget(card);


    const finalY =

        initialTarget.y -

        (scrollTarget - scrollStart);


    const direction =

        initialTarget.x >= start.x ? 1 : -1;


    return animate(

        settings.walkingDuration,

        progress => {

            const t = ease(progress);


            window.scrollTo({

                top: lerp(

                    scrollStart,

                    scrollTarget,

                    t

                ),

                behavior: "instant"

            });


            positionCharacter(

                lerp(start.x, initialTarget.x, t),

                lerp(start.y, finalY, t),

                lerp(start.scale, initialTarget.scale, t),

                direction

            );


            walkingPose(progress, 5);

        }

    );

}


// ==========================================
// PRESS THE CONTACT BUTTON
// ==========================================

async function pressButton(card) {

    const target = getButtonTarget(card);

    positionCharacter(

        target.x,

        target.y,

        target.scale,

        target.direction

    );


    standPose(1);


    const handX =

        151 +

        (target.iconX - target.x) /

        (target.scale * target.direction);


    const handY =

        394 +

        (target.iconY - target.y) /

        target.scale;


    const parts = characterParts;


    // RAISE HAND

    const completed = await animate(

        settings.pressingDuration,

        progress => {

            const t = ease(progress);

            const x = lerp(198, handX, t);

            const y = lerp(280, handY, t);


            parts.rightArm.setAttribute(

                "d",

                `M151 190

                 L${lerp(190,215,t)}
                  ${lerp(232,213,t)}

                 L${x} ${y}`

            );


            moveHand(parts.rightHand, x, y);

        }

    );


    if (!completed) return false;


    // PRESS CARD

    card.classList.add("contact-pressed");

    setStatus("CONNECTION ESTABLISHED");

    await wait(settings.buttonHoldDuration);

    card.classList.remove("contact-pressed");

    return true;

}


// ==========================================
// WALK BACK TO WORKSTATION
// ==========================================

async function walkBack(card) {

    const start = getButtonTarget(card);

    const workstationPosition = getWorkstationPosition();

    if (!workstationPosition) return false;


    const scrollStart = window.scrollY;

    const scrollTarget = getScrollTarget(originalSVG);


    const finalY =

        workstationPosition.y -

        (scrollTarget - scrollStart);


    const direction =

        workstationPosition.x >= start.x ? 1 : -1;


    return animate(

        settings.returningDuration,

        progress => {

            const t = ease(progress);


            window.scrollTo({

                top: lerp(

                    scrollStart,

                    scrollTarget,

                    t

                ),

                behavior: "instant"

            });


            positionCharacter(

                lerp(start.x, workstationPosition.x, t),

                lerp(start.y, finalY, t),

                lerp(start.scale, workstationPosition.scale, t),

                direction

            );


            walkingPose(progress, 5);

        }

    );

}


// ==========================================
// RESTORE ORIGINAL STICKMAN
// ==========================================

function restoreCharacter() {

    if (

        savedCharacter &&

        originalParent &&

        stickman

    ) {

        stickman.removeAttribute("transform");


        // Restore original body and hand positions

        stickman.replaceChildren(

            ...Array.from(savedCharacter.childNodes).map(

                node => node.cloneNode(true)

            )

        );


        if (

            originalNextSibling &&

            originalNextSibling.parentNode === originalParent

        ) {

            originalParent.insertBefore(

                stickman,

                originalNextSibling

            );

        } else {

            originalParent.appendChild(stickman);

        }

    }


    walker?.remove();

    walker = null;

    walkerSVG = null;

    savedCharacter = null;

    characterParts = null;


    workstation?.classList.remove(

        "contact-journey-active"

    );


    if (codingStatus && previousCodingStatus) {

        codingStatus.textContent = previousCodingStatus;

    }

}


// ==========================================
// RESET INTERFACE
// ==========================================

function resetContact() {

    animationID++;

    restoreCharacter();


    contactCards.forEach(card => {

        card.classList.remove(

            "contact-selected",

            "contact-pressed"

        );

    });


    connectionStatus?.classList.remove("connecting");

    setStatus("READY TO CONNECT");

    selectedCard = null;

    busy = false;

}


// ==========================================
// MAIN CONTACT ANIMATION
// ==========================================

async function handleContactClick(event) {

    // Preserve standard browser shortcuts

    if (

        event.ctrlKey ||

        event.metaKey ||

        event.shiftKey ||

        event.altKey

    ) return;


    // Normal links for reduced-motion users

    if (

        reducedMotion.matches ||

        !stickman ||

        !originalSVG

    ) return;


    event.preventDefault();

    if (busy) return;


    busy = true;

    const currentID = ++animationID;

    const card = event.currentTarget;

    const destination = card.href;

    selectedCard = card;

    originalScroll = window.scrollY;


    try {

        // ======================================
        // STEP 1 — SELECT CONTACT BUTTON
        // ======================================

        card.classList.add("contact-selected");

        connectionStatus?.classList.add("connecting");

        setStatus("ESTABLISHING CONNECTION...");


        // ======================================
        // STEP 2 — SHOW CODING STICKMAN
        // ======================================

        await moveCamera(

            getScrollTarget(originalSVG),

            settings.cameraDuration

        );

        if (currentID !== animationID) return;


        if (codingStatus) {

            previousCodingStatus = codingStatus.textContent;

            codingStatus.textContent = "CONTACT REQUEST";

        }


        workstation?.classList.add(

            "contact-journey-active"

        );


        const start = getWorkstationPosition();

        if (!start) {

            throw new Error("Stickman position unavailable.");

        }


        // ======================================
        // STEP 3 — MOVE EXISTING STICKMAN
        // ======================================

        const characterCreated = createWalkingLayer();

        if (!characterCreated) {

            throw new Error("Stickman SVG structure mismatch.");

        }


        positionCharacter(

            start.x,

            start.y,

            start.scale

        );


        standPose(0);


        // ======================================
        // STEP 4 — STAND UP
        // ======================================

        await animate(

            settings.standingDuration,

            progress => {

                standPose(progress);

            }

        );

        if (currentID !== animationID) return;


        // ======================================
        // STEP 5 — WALK TOWARDS BUTTON
        // ======================================

        await walkToButton(card);

        if (currentID !== animationID) return;


        // ======================================
        // STEP 6 — PRESS BUTTON
        // ======================================

        await pressButton(card);

        if (currentID !== animationID) return;


        // ======================================
        // STEP 7 — RETURN TO WORKSTATION
        // ======================================

        await walkBack(card);

        if (currentID !== animationID) return;


        const originalPosition = getWorkstationPosition();

        if (originalPosition) {

            positionCharacter(

                originalPosition.x,

                originalPosition.y,

                originalPosition.scale

            );

        }


        // ======================================
        // STEP 8 — SIT DOWN
        // ======================================

        await animate(

            settings.sittingDuration,

            progress => {

                standPose(1 - progress);

            }

        );

        if (currentID !== animationID) return;


        // ======================================
        // STEP 9 — RESUME CODING
        // ======================================

        restoreCharacter();

        await wait(settings.finalDelay);

        if (currentID !== animationID) return;


        // ======================================
        // STEP 10 — OPEN ACTUAL CONTACT
        // ======================================

        resetContact();

        window.location.assign(destination);


    } catch (error) {

        console.error(

            "Contact animation error:",

            error

        );


        // Keep contact functionality available
        // even if the animation fails.

        if (currentID === animationID) {

            resetContact();

            window.location.assign(destination);

        }

    }

}


// ==========================================
// CONTACT CARD EVENTS
// ==========================================

contactCards.forEach(card => {

    card.addEventListener(

        "click",

        handleContactClick

    );

});


// ==========================================
// CANCEL ANIMATION
// ==========================================

window.addEventListener("keydown", event => {

    if (event.key === "Escape" && busy) {

        resetContact();

        window.scrollTo({

            top: originalScroll,

            behavior: "instant"

        });

    }

});


// Cancel if screen size changes during movement

window.addEventListener("resize", () => {

    if (busy) {

        resetContact();

    }

});


// Restore after returning from another website

window.addEventListener("pageshow", event => {

    if (event.persisted) {

        resetContact();

    }

});


// Respect reduced-motion changes

reducedMotion.addEventListener("change", event => {

    if (event.matches && busy) {

        resetContact();

    }

});