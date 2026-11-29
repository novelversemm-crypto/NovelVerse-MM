
/* =========================================================
   NOVELVERSE MM — ADSTERRA MONETIZATION SYSTEM
   Version: 5.0

   DISPLAY BANNERS ONLY:
   - 468x60
   - 320x50

   REMOVED:
   - Native Banner
   - Popunder
   - Smartlink
   - Social Bar

   Loading:
   - Original Adsterra iframe.srcdoc method
   - Separate iframe for each ad slot
   - Dynamic slot detection
   ========================================================= */


/* =========================================================
   01. DISPLAY BANNER CONFIGURATION
   ========================================================= */

const ADSTERRA_DISPLAY_BANNERS = {

    "468x60": {
        key: "5674f74bbf5edf19e02d04b5f5a8a300",
        width: 468,
        height: 60
    },

    "320x50": {
        key: "d9ecc4ee5678a5a8064de13832714bed",
        width: 320,
        height: 50
    }

};


/* =========================================================
   02. DISPLAY SLOT DEFAULTS
   data-ad-unit မရှိသည့် Slot များအတွက်
   ========================================================= */

const ADSTERRA_SLOT_DEFAULTS = {

    // General
    "ad-slot-header": "468x60",
    "ad-slot-middle": "320x50",
    "ad-slot-bottom": "320x50",
    "ad-slot-grid": "320x50",
    "ad-slot-popular": "468x60",

    // Additional
    "ad-slot-popular-bottom": "468x60",
    "ad-slot-grid-bottom": "320x50",

    // Reader
    "ad-slot-reader-first": "468x60",
    "ad-slot-reader-middle": "320x50",
    "ad-slot-reader-second": "468x60",

    // Former Native Slots → Display
    "ad-slot-hero": "468x60",
    "ad-slot-status": "320x50",
    "ad-slot-reader-start": "320x50",
    "ad-slot-reader-end": "320x50",

    // Library
    "ad-slot-library-header": "320x50",
    "ad-slot-library-native": "320x50",
    "ad-slot-library-bottom": "320x50",

    // Profile
    "ad-slot-profile-header": "320x50",
    "ad-slot-profile-native": "320x50",

    // Top Up
    "ad-slot-topup-header": "320x50",
    "ad-slot-topup-native": "320x50"

};


/* =========================================================
   03. DETECT DISPLAY BANNER CONFIG
   ========================================================= */

function getAdsterraAdConfig(slot) {

    if (!slot) return null;

    const unit = (slot.dataset.adUnit || "")
        .toLowerCase()
        .trim();

    // Explicit 468x60 or 320x50
    if (ADSTERRA_DISPLAY_BANNERS[unit]) {

        return ADSTERRA_DISPLAY_BANNERS[unit];

    }

    // Native settings from old HTML are converted to Display
    if (
        unit === "native" ||
        unit === "nativebanner" ||
        unit === "native-banner" ||
        unit === "display"
    ) {

        return ADSTERRA_DISPLAY_BANNERS[
            ADSTERRA_SLOT_DEFAULTS[slot.id] || "320x50"
        ];

    }

    // Default size based on slot ID
    const size =
        ADSTERRA_SLOT_DEFAULTS[slot.id] || "320x50";

    return ADSTERRA_DISPLAY_BANNERS[size];

}


/* =========================================================
   04. CREATE IFRAME
   ========================================================= */

function createAdsterraIframe(width, height) {

    const iframe = document.createElement("iframe");

    iframe.width = String(width);
    iframe.height = String(height);

    iframe.title = "Advertisement";

    iframe.loading = "lazy";
    iframe.scrolling = "no";

    iframe.setAttribute("frameborder", "0");

    iframe.style.display = "block";
    iframe.style.width = "100%";
    iframe.style.maxWidth = width + "px";
    iframe.style.height = height + "px";
    iframe.style.border = "none";
    iframe.style.overflow = "hidden";
    iframe.style.margin = "0 auto";
    iframe.style.background = "transparent";

    return iframe;

}


/* =========================================================
   05. LOAD DISPLAY BANNER
   Original Adsterra Display Script
   ========================================================= */

function loadDisplayBanner(slot, config) {

    if (!slot || !config) return;

    const iframe = createAdsterraIframe(
        config.width,
        config.height
    );

    iframe.srcdoc = `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">

            <meta
                name="viewport"
                content="width=device-width, initial-scale=1.0"
            >

            <style>
                * {
                    box-sizing: border-box;
                }

                html,
                body {
                    width: 100%;
                    height: 100%;
                    margin: 0;
                    padding: 0;
                    overflow: hidden;
                    background: transparent;
                    text-align: center;
                }
            </style>
        </head>

        <body>

            <script type="text/javascript">
                atOptions = {
                    'key': '${config.key}',
                    'format': 'iframe',
                    'height': ${config.height},
                    'width': ${config.width},
                    'params': {}
                };
            <\/script>

            <script
                type="text/javascript"
                data-cfasync="false"
                src="https://bauval.org/22/${config.key}">
            <\/script>

        </body>
        </html>
    `;

    slot.appendChild(iframe);

}


/* =========================================================
   06. MAIN AD SLOT LOADER
   ========================================================= */

function loadAdsterraSlot(slot, forceReload = false) {

    if (!slot) return;

    // Prevent duplicate loading
    if (
        slot.dataset.adLoaded === "true" &&
        !forceReload
    ) {
        return;
    }

    const config = getAdsterraAdConfig(slot);

    if (!config) return;

    // Mark loaded
    slot.dataset.adLoaded = "true";
    slot.dataset.adType = "display";

    // Clear old content
    slot.innerHTML = "";

    // Slot styling
    slot.style.display = "flex";
    slot.style.justifyContent = "center";
    slot.style.alignItems = "center";
    slot.style.width = "100%";
    slot.style.maxWidth = "100%";
    slot.style.overflow = "hidden";

    // Set reserved height
    slot.style.minHeight = config.height + "px";

    // Load Display Banner
    loadDisplayBanner(slot, config);

}


/* =========================================================
   07. LOAD ALL AD SLOTS
   ========================================================= */

function loadAllAdSlots() {

    const slots = document.querySelectorAll(
        "[data-ad-unit], [id^='ad-slot-']"
    );

    slots.forEach(slot => {

        loadAdsterraSlot(slot);

    });

}


/* =========================================================
   08. LEGACY DIRECT LOADER
   Keep compatibility with old function calls
   ========================================================= */

function loadBannerAdsById(slotId, adKey, width, height) {

    const slots = document.querySelectorAll(
        `[id="${slotId}"]`
    );

    slots.forEach(slot => {

        loadAdsterraSlot(slot);

    });

}


/* =========================================================
   09. DYNAMIC SLOT OBSERVER
   Reader.js မှ နောက်မှထည့်လာသော Slot များ
   ========================================================= */

let adSlotObserver = null;

function observeDynamicAdSlots() {

    if (!("MutationObserver" in window)) return;

    if (adSlotObserver) return;

    if (!document.body) return;

    adSlotObserver = new MutationObserver(mutations => {

        let shouldScan = false;

        mutations.forEach(mutation => {

            mutation.addedNodes.forEach(node => {

                if (node.nodeType !== 1) return;

                // Added node itself is an ad slot
                if (
                    node.matches &&
                    node.matches(
                        "[data-ad-unit], [id^='ad-slot-']"
                    )
                ) {

                    shouldScan = true;

                }

                // Added node contains ad slots
                if (
                    node.querySelector &&
                    node.querySelector(
                        "[data-ad-unit], [id^='ad-slot-']"
                    )
                ) {

                    shouldScan = true;

                }

            });

        });

        if (shouldScan) {

            loadAllAdSlots();

        }

    });

    adSlotObserver.observe(document.body, {
        childList: true,
        subtree: true
    });

}


/* =========================================================
   10. INITIALIZE AD SYSTEM
   ========================================================= */

function initializeAdsterraSystem() {

    loadAllAdSlots();

    observeDynamicAdSlots();

}


/* =========================================================
   11. PUBLIC API
   ========================================================= */

window.NovelVerseAds = {

    // Load new/unloaded ad slots
    load: function () {

        loadAllAdSlots();

    },

    // Reload one slot or all slots
    reload: function (slotId) {

        if (slotId) {

            const slots = document.querySelectorAll(
                `[id="${slotId}"]`
            );

            slots.forEach(slot => {

                slot.dataset.adLoaded = "false";

                slot.innerHTML = "";

                loadAdsterraSlot(slot, true);

            });

        } else {

            const slots = document.querySelectorAll(
                "[data-ad-unit], [id^='ad-slot-']"
            );

            slots.forEach(slot => {

                slot.dataset.adLoaded = "false";

                slot.innerHTML = "";

                loadAdsterraSlot(slot, true);

            });

        }

    },

    // Load a specific slot
    loadBanner: function (slotId) {

        const slots = document.querySelectorAll(
            `[id="${slotId}"]`
        );

        slots.forEach(slot => {

            loadAdsterraSlot(slot);

        });

    }

};


/* =========================================================
   12. START
   ========================================================= */

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeAdsterraSystem,
        { once: true }
    );

} else {

    initializeAdsterraSystem();

}
