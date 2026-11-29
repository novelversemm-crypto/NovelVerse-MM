
/* =========================================================
   NOVELVERSE MM — ADSTERRA DISPLAY BANNER SYSTEM
   Version: 3.0

   DISPLAY BANNERS ONLY
   - 728x90
   - 468x60
   - 300x250
   - 320x50
   - 160x600

   Native Banner: DISABLED
   Popunder: DISABLED
   Smartlink: DISABLED
   Social Bar: DISABLED

   Loading method:
   Original iframe.srcdoc method
   ========================================================= */


/* =========================================================
   01. ADSTERRA DISPLAY BANNER CONFIGURATION
   ========================================================= */

const ADSTERRA_DISPLAY_BANNERS = {

    "728x90": {
        key: "16c68e3aefaacecc435c1bf4c390e7b8",
        width: 728,
        height: 90
    },

    "468x60": {
        key: "5674f74bbf5edf19e02d04b5f5a8a300",
        width: 468,
        height: 60
    },

    "300x250": {
        key: "ed33632dcdf22322f7ed9d69595ff5e4",
        width: 300,
        height: 250
    },

    "320x50": {
        key: "d9ecc4ee5678a5a8064de13832714bed",
        width: 320,
        height: 50
    },

    "160x600": {
        key: "c21aa6dfb6ac3d9311f1e2747b8439ee",
        width: 160,
        height: 600
    }

};


/* =========================================================
   02. LEGACY SLOT FALLBACK
   data-ad-unit မရှိတဲ့ Slot များအတွက်သာ အသုံးပြုမည်။
   ========================================================= */

const ADSTERRA_SLOT_DEFAULTS = {

    "ad-slot-header": "728x90",

    "ad-slot-middle": "300x250",

    "ad-slot-bottom": "320x50",

    "ad-slot-hero": "300x250",

    "ad-slot-status": "468x60",

    "ad-slot-grid": "300x250",

    "ad-slot-popular": "300x250",

    "ad-slot-popular-bottom": "468x60",

    "ad-slot-grid-bottom": "320x50",

    "ad-slot-reader-start": "468x60",

    "ad-slot-reader-first": "468x60",

    "ad-slot-reader-middle": "300x250",

    "ad-slot-reader-second": "468x60",

    "ad-slot-reader-end": "468x60",

    "ad-slot-library-header": "728x90",

    "ad-slot-library-native": "300x250",

    "ad-slot-library-bottom": "320x50",

    "ad-slot-profile-header": "320x50",

    "ad-slot-profile-native": "320x50",

    "ad-slot-topup-header": "320x50",

    "ad-slot-topup-native": "320x50"

};


/* =========================================================
   03. GET BANNER CONFIGURATION
   ========================================================= */

function getAdsterraBannerConfig(slot) {

    if (!slot) return null;

    let unit = slot.dataset.adUnit || "";

    unit = unit.toLowerCase().trim();

    // Native Banner ကို Display Banner အဖြစ် ပြောင်းမည်။
    if (
        unit === "native" ||
        unit === "nativebanner" ||
        unit === "native-banner"
    ) {
        unit = "";
    }

    // data-ad-unit မှ အရွယ်အစားရယူမည်။
    const supportedSizes = [
        "728x90",
        "468x60",
        "300x250",
        "320x50",
        "160x600"
    ];

    if (supportedSizes.includes(unit)) {
        return ADSTERRA_DISPLAY_BANNERS[unit];
    }

    // data-ad-unit မရှိပါက Slot ID အလိုက် ရွေးမည်။
    const fallbackSize =
        ADSTERRA_SLOT_DEFAULTS[slot.id] || "300x250";

    return ADSTERRA_DISPLAY_BANNERS[fallbackSize];

}


/* =========================================================
   04. LOAD DISPLAY BANNER INTO SLOT
   Original iframe.srcdoc method
   ========================================================= */

function loadBannerAdsById(slotId, adKey, width, height) {

    const slots = document.querySelectorAll(
        `[id="${slotId}"]`
    );

    if (!slots || slots.length === 0) return;

    slots.forEach(slot => {

        loadAdsterraBanner(slot, {
            key: adKey,
            width: width,
            height: height
        });

    });

}


/* =========================================================
   05. MAIN DISPLAY BANNER LOADER
   ========================================================= */

function loadAdsterraBanner(slot, config) {

    if (!slot || !config) return;

    // တစ်ကြိမ် Load ပြီးသားဆို ထပ်မလုပ်ပါ။
    if (slot.dataset.adLoaded === "true") return;

    // လက်ရှိ Slot အရွယ်အစား သတ်မှတ်ခြင်း။
    const width = Number(config.width);
    const height = Number(config.height);

    if (
        !config.key ||
        !Number.isFinite(width) ||
        !Number.isFinite(height)
    ) {
        return;
    }

    slot.dataset.adLoaded = "true";

    // Slot အတွင်း အရင် Content ကိုရှင်းမည်။
    slot.innerHTML = "";

    slot.style.display = "flex";
    slot.style.justifyContent = "center";
    slot.style.alignItems = "center";
    slot.style.width = "100%";
    slot.style.overflow = "hidden";

    // သီးခြား iframe တစ်ခု ဖန်တီးမည်။
    const iframe = document.createElement("iframe");

    iframe.width = "100%";
    iframe.height = height + "px";

    iframe.title = "Advertisement";

    iframe.loading = "lazy";

    iframe.scrolling = "no";

    iframe.style.display = "block";
    iframe.style.width = "100%";
    iframe.style.maxWidth = width + "px";
    iframe.style.height = height + "px";
    iframe.style.border = "none";
    iframe.style.overflow = "hidden";
    iframe.style.margin = "0 auto";
    iframe.style.background = "transparent";

    iframe.setAttribute("frameborder", "0");

    // Adsterra Script ကို iframe အတွင်း သီးခြားထည့်မည်။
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
                    'height': ${height},
                    'width': ${width},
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

    // Slot ထဲသို့ iframe ထည့်မည်။
    slot.appendChild(iframe);

}


/* =========================================================
   06. AUTO SCAN ALL AD SLOTS
   ========================================================= */

function loadAllAdSlots() {

    const slots = document.querySelectorAll(
        "[data-ad-unit], [id^='ad-slot-']"
    );

    slots.forEach(slot => {

        if (slot.dataset.adLoaded === "true") return;

        const config = getAdsterraBannerConfig(slot);

        if (!config) return;

        loadAdsterraBanner(slot, config);

    });

}


/* =========================================================
   07. DYNAMIC SLOT OBSERVER
   Reader.js မှ နောက်မှ ထည့်သွင်းသော Slot များကို
   အလိုအလျောက် ရှာဖွေ Load လုပ်မည်။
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

                if (
                    node.matches &&
                    (
                        node.matches("[data-ad-unit]") ||
                        node.matches("[id^='ad-slot-']")
                    )
                ) {
                    shouldScan = true;
                }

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
   08. INITIALIZE AD SYSTEM
   ========================================================= */

function initializeAdsterraSystem() {

    // Page ပေါ်ရှိ Ad Slot အားလုံးကို Load မည်။
    loadAllAdSlots();

    // နောက်မှ ထပ်ထည့်လာမည့် Slot များကို စောင့်ကြည့်မည်။
    observeDynamicAdSlots();

}


/* =========================================================
   09. PUBLIC API
   ========================================================= */

window.NovelVerseAds = {

    load: function () {

        loadAllAdSlots();

    },

    reload: function (slotId) {

        if (slotId) {

            const slots = document.querySelectorAll(
                `[id="${slotId}"]`
            );

            slots.forEach(slot => {

                slot.dataset.adLoaded = "false";

                slot.innerHTML = "";

                const config = getAdsterraBannerConfig(slot);

                if (config) {
                    loadAdsterraBanner(slot, config);
                }

            });

        } else {

            loadAllAdSlots();

        }

    },

    loadBanner: function (slotId) {

        const slots = document.querySelectorAll(
            `[id="${slotId}"]`
        );

        slots.forEach(slot => {

            const config = getAdsterraBannerConfig(slot);

            if (config) {
                loadAdsterraBanner(slot, config);
            }

        });

    }

};


/* =========================================================
   10. START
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
