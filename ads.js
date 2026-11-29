
/* =========================================================
   NOVELVERSE MM — ADSTERRA MONETIZATION SYSTEM
   Version: 4.0

   DISPLAY BANNERS:
   - 468x60
   - 320x50

   NATIVE BANNER:
   - Adsterra Native Banner

   DISABLED:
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
   02. NATIVE BANNER CONFIGURATION
   ========================================================= */

const ADSTERRA_NATIVE_BANNER = {

    key: "372f446d4356df7eafe748842152e836",

    script:
        "https://bauval.org/21/372f446d4356df7eafe748842152e836",

    container:
        "container-372f446d4356df7eafe748842152e836",

    height: 250

};


/* =========================================================
   03. NATIVE SLOT IDs
   data-ad-unit မရှိသည့်အခါ အသုံးပြုမည်။
   ========================================================= */

const ADSTERRA_NATIVE_SLOT_IDS = [

    "ad-slot-hero",
    "ad-slot-status",

    "ad-slot-reader-start",
    "ad-slot-reader-end",

    "ad-slot-library-native",
    "ad-slot-profile-native",
    "ad-slot-topup-native"

];


/* =========================================================
   04. DISPLAY SLOT DEFAULTS
   data-ad-unit မရှိသည့် Display Slot များအတွက်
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

    // Library
    "ad-slot-library-header": "320x50",
    "ad-slot-library-bottom": "320x50",

    // Profile
    "ad-slot-profile-header": "320x50",

    // Top Up
    "ad-slot-topup-header": "320x50"

};


/* =========================================================
   05. DETECT AD TYPE
   ========================================================= */

function getAdsterraAdConfig(slot) {

    if (!slot) return null;

    const unit = (slot.dataset.adUnit || "")
        .toLowerCase()
        .trim();

    // Explicit Native setting
    if (
        unit === "native" ||
        unit === "nativebanner" ||
        unit === "native-banner"
    ) {
        return {
            type: "native",
            config: ADSTERRA_NATIVE_BANNER
        };
    }

    // Explicit Display setting
    if (
        unit === "320x50" ||
        unit === "468x60"
    ) {
        return {
            type: "display",
            config: ADSTERRA_DISPLAY_BANNERS[unit]
        };
    }

    // Legacy Native Slot IDs
    if (ADSTERRA_NATIVE_SLOT_IDS.includes(slot.id)) {

        return {
            type: "native",
            config: ADSTERRA_NATIVE_BANNER
        };

    }

    // Display fallback
    const fallbackSize =
        ADSTERRA_SLOT_DEFAULTS[slot.id] || "320x50";

    return {
        type: "display",
        config: ADSTERRA_DISPLAY_BANNERS[fallbackSize]
    };

}


/* =========================================================
   06. CREATE IFRAME
   ========================================================= */

function createAdsterraIframe(width, height) {

    const iframe = document.createElement("iframe");

    iframe.width = "100%";
    iframe.height = height + "px";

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
   07. LOAD DISPLAY BANNER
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
   08. LOAD NATIVE BANNER
   Original Adsterra Native Script
   ========================================================= */

function loadNativeBanner(slot, config) {

    if (!slot || !config) return;

    const iframe = createAdsterraIframe(
        600,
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
                    min-height: 100%;
                    margin: 0;
                    padding: 0;
                    overflow-x: hidden;
                    background: transparent;
                }

                body {
                    text-align: center;
                }

                #${config.container} {
                    width: 100%;
                    max-width: 100%;
                    margin: 0 auto;
                }
            </style>
        </head>

        <body>

            <script
                async
                fetchpriority="high"
                data-cfasync="false"
                src="${config.script}">
            <\/script>

            <div id="${config.container}"></div>

        </body>
        </html>
    `;

    slot.appendChild(iframe);

}


/* =========================================================
   09. MAIN AD SLOT LOADER
   ========================================================= */

function loadAdsterraSlot(slot, forceReload = false) {

    if (!slot) return;

    // Already loaded
    if (
        slot.dataset.adLoaded === "true" &&
        !forceReload
    ) {
        return;
    }

    const ad = getAdsterraAdConfig(slot);

    if (!ad || !ad.config) return;

    // Mark as loaded
    slot.dataset.adLoaded = "true";
    slot.dataset.adType = ad.type;

    // Clear old content
    slot.innerHTML = "";

    // Slot styling
    slot.style.display = "flex";
    slot.style.justifyContent = "center";
    slot.style.alignItems = "center";
    slot.style.width = "100%";
    slot.style.overflow = "hidden";

    // Load correct ad type
    if (ad.type === "native") {

        loadNativeBanner(slot, ad.config);

    } else {

        loadDisplayBanner(slot, ad.config);

    }

}


/* =========================================================
   10. LOAD ALL AD SLOTS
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
   11. LEGACY DIRECT LOADER
   Keep compatibility with old function calls
   ========================================================= */

function loadBannerAdsById(slotId, adKey, width, height) {

    const slots = document.querySelectorAll(
        `[id="${slotId}"]`
    );

    slots.forEach(slot => {

        // Use the slot's configured ad type.
        loadAdsterraSlot(slot);

    });

}


/* =========================================================
   12. DYNAMIC SLOT OBSERVER
   Reader.js မှ နောက်မှ ထည့်လာသော Slot များ
   ========================================================= */

let adSlotObserver = null;

function observeDynamicAdSlots() {

    if (!("MutationObserver" in window)) return;

    if (adSlotObserver) return;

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
   13. INITIALIZE AD SYSTEM
   ========================================================= */

function initializeAdsterraSystem() {

    loadAllAdSlots();

    observeDynamicAdSlots();

}


/* =========================================================
   14. PUBLIC API
   ========================================================= */

window.NovelVerseAds = {

    // Load any new/unloaded ad slots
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
   15. START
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
