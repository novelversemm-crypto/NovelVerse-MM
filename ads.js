
/* =========================================================
   NOVELVERSE MM — ADSTERRA MONETIZATION SYSTEM
   Version: 3.0

   Ad Formats:
   - Native Banner
   - Banner 728x90
   - Banner 468x60
   - Banner 300x250
   - Banner 320x50
   - Banner 160x600

   Features:
   - Isolated iframe for each ad
   - Dynamic Ad Slot Detection
   - Responsive Display Banners
   - Duplicate Loading Protection
   - Native Banner Support
   - Manual Load / Reload API

   Popunder: DISABLED
   Smartlink: DISABLED
   Social Bar: DISABLED
   ========================================================= */

(function () {
    'use strict';

    /* =====================================================
       01. PREVENT DOUBLE INITIALIZATION
       ===================================================== */

    if (window.__NOVELVERSE_ADS_INITIALIZED__) {
        return;
    }

    window.__NOVELVERSE_ADS_INITIALIZED__ = true;


    /* =====================================================
       02. ADSTERRA CONFIGURATION
       ===================================================== */

    const ADSTERRA_ADS = {

        native: {
            type: 'native',
            key: '372f446d4356df7eafe748842152e836',
            width: 300,
            height: 250,
            script: 'https://bauval.org/21/372f446d4356df7eafe748842152e836'
        },

        '728x90': {
            type: 'banner',
            key: '16c68e3aefaacecc435c1bf4c390e7b8',
            width: 728,
            height: 90
        },

        '468x60': {
            type: 'banner',
            key: '5674f74bbf5edf19e02d04b5f5a8a300',
            width: 468,
            height: 60
        },

        '300x250': {
            type: 'banner',
            key: 'ed33632dcdf22322f7ed9d69595ff5e4',
            width: 300,
            height: 250
        },

        '320x50': {
            type: 'banner',
            key: 'd9ecc4ee5678a5a8064de13832714bed',
            width: 320,
            height: 50
        },

        '160x600': {
            type: 'banner',
            key: 'c21aa6dfb6ac3d9311f1e2747b8439ee',
            width: 160,
            height: 600
        }

    };


    /* =====================================================
       03. LEGACY SLOT MAPPING
       
       data-ad-unit ရှိပါက HTML Format ကို ဦးစားပေးမည်။
       ID တူပြီး Format မတူနိုင်သော Slot များကို
       Legacy Mapping ထဲတွင် မသတ်မှတ်ထားပါ။
       ===================================================== */

    const LEGACY_SLOTS = {

        // Common slots
        'ad-slot-header': '728x90',
        'ad-slot-bottom': '320x50',
        'ad-slot-hero': 'native',
        'ad-slot-status': 'native',
        'ad-slot-popular-bottom': '468x60',
        'ad-slot-sidebar': '160x600',

        // Reader page
        'ad-slot-reader-start': 'native',
        'ad-slot-reader-first': '468x60',
        'ad-slot-reader-middle': '300x250',
        'ad-slot-reader-second': '468x60',
        'ad-slot-reader-end': 'native',
        'ad-slot-grid-bottom': '320x50',

        // Library page
        'ad-slot-library-header': '728x90',
        'ad-slot-library-native': 'native',
        'ad-slot-library-bottom': '320x50',

        // Profile page
        'ad-slot-profile-header': '320x50',
        'ad-slot-profile-native': 'native',

        // Top Up page
        'ad-slot-topup-header': '320x50',
        'ad-slot-topup-native': 'native'

    };


    /* =====================================================
       04. SLOT STYLING
       ===================================================== */

    function prepareSlot(slot, ad) {

        slot.classList.add('adsterra-slot');

        slot.style.display = 'block';
        slot.style.width = '100%';
        slot.style.maxWidth = ad.width + 'px';
        slot.style.margin = '20px auto';
        slot.style.textAlign = 'center';
        slot.style.overflow = 'hidden';
        slot.style.boxSizing = 'border-box';
        slot.style.position = 'relative';

        if (ad.type === 'native') {

            slot.style.height = ad.height + 'px';
            slot.style.minHeight = ad.height + 'px';

        } else {

            slot.style.height = ad.height + 'px';
            slot.style.minHeight = '0';

        }

    }


    /* =====================================================
       05. CREATE BANNER HTML
       ===================================================== */

    function createBannerDocument(ad) {

        return `
            <!DOCTYPE html>
            <html lang="en">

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
                        margin: 0;
                        padding: 0;
                        width: ${ad.width}px;
                        height: ${ad.height}px;
                        overflow: hidden;
                        background: transparent;
                    }
                </style>

            </head>

            <body>

                <script>
                    var atOptions = {
                        'key': '${ad.key}',
                        'format': 'iframe',
                        'height': ${ad.height},
                        'width': ${ad.width},
                        'params': {}
                    };
                <\/script>

                <script
                    data-cfasync="false"
                    src="https://bauval.org/22/${ad.key}">
                <\/script>

            </body>
            </html>
        `;

    }


    /* =====================================================
       06. CREATE NATIVE BANNER HTML
       ===================================================== */

    function createNativeDocument(ad) {

        return `
            <!DOCTYPE html>
            <html lang="en">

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
                        margin: 0;
                        padding: 0;
                        width: 100%;
                        min-height: ${ad.height}px;
                        overflow: hidden;
                        background: transparent;
                    }

                    #container-${ad.key} {
                        width: 100%;
                        max-width: ${ad.width}px;
                        min-height: ${ad.height}px;
                        margin: 0 auto;
                    }
                </style>

            </head>

            <body>

                <div id="container-${ad.key}"></div>

                <script
                    async
                    fetchpriority="high"
                    data-cfasync="false"
                    src="${ad.script}">
                <\/script>

            </body>
            </html>
        `;

    }


    /* =====================================================
       07. CREATE ISOLATED IFRAME
       ===================================================== */

    function createAdIframe(slot, format) {

        const ad = ADSTERRA_ADS[format];

        if (!ad) {

            console.warn(
                '[NovelVerse Ads] Unknown format:',
                format
            );

            return;

        }

        // Prevent duplicate loading
        if (slot.dataset.adLoaded === 'true') {
            return;
        }

        slot.dataset.adLoaded = 'true';
        slot.dataset.adFormat = format;

        prepareSlot(slot, ad);

        const iframe = document.createElement('iframe');

        iframe.title = 'Advertisement';

        iframe.setAttribute('scrolling', 'no');

        iframe.setAttribute(
            'loading',
            slot.dataset.adLoading || 'lazy'
        );

        iframe.setAttribute(
            'referrerpolicy',
            'strict-origin-when-cross-origin'
        );

        /*
         * Restrict ad iframe permissions.
         * Popups and top-level navigation are not allowed.
         */

        iframe.setAttribute(
            'sandbox',
            'allow-scripts allow-forms'
        );

        iframe.style.display = 'block';
        iframe.style.border = '0';
        iframe.style.margin = '0';
        iframe.style.padding = '0';
        iframe.style.overflow = 'hidden';
        iframe.style.background = 'transparent';
        iframe.style.colorScheme = 'normal';

        if (ad.type === 'native') {

            iframe.style.width = '100%';
            iframe.style.maxWidth = ad.width + 'px';
            iframe.style.height = ad.height + 'px';
            iframe.style.margin = '0 auto';

            iframe.srcdoc = createNativeDocument(ad);

        } else {

            /*
             * Keep the original banner dimensions inside
             * the iframe, then scale down on small screens.
             */

            iframe.style.width = ad.width + 'px';
            iframe.style.height = ad.height + 'px';

            iframe.style.position = 'absolute';
            iframe.style.top = '0';
            iframe.style.left = '50%';
            iframe.style.transformOrigin = 'center top';

            iframe.srcdoc = createBannerDocument(ad);

            slot.replaceChildren(iframe);

            resizeBanner(slot, iframe, ad);

            return;

        }

        slot.replaceChildren(iframe);

    }


    /* =====================================================
       08. RESPONSIVE BANNER RESIZE
       ===================================================== */

    function resizeBanner(slot, iframe, ad) {

        const availableWidth = slot.clientWidth || ad.width;

        const scale = Math.min(
            1,
            availableWidth / ad.width
        );

        iframe.style.transform =
            'translateX(-50%) scale(' + scale + ')';

        slot.style.height =
            Math.ceil(ad.height * scale) + 'px';

    }


    /* =====================================================
       09. GET SLOT FORMAT
       ===================================================== */

    function getSlotFormat(slot) {

        return (
            slot.dataset.adUnit ||
            LEGACY_SLOTS[slot.id] ||
            null
        );

    }


    /* =====================================================
       10. LOAD ONE SLOT
       ===================================================== */

    function loadSlot(slot, manualFormat) {

        if (!slot || slot.nodeType !== 1) {
            return;
        }

        const format =
            manualFormat ||
            getSlotFormat(slot);

        if (!format) {
            return;
        }

        if (!ADSTERRA_ADS[format]) {

            console.warn(
                '[NovelVerse Ads] Invalid ad format:',
                format,
                'Slot:',
                slot.id
            );

            return;

        }

        createAdIframe(slot, format);

    }


    /* =====================================================
       11. LOAD ALL EXISTING SLOTS
       ===================================================== */

    function loadAllAdSlots() {

        const slots = new Set();

        // Modern data-ad-unit slots
        document.querySelectorAll('[data-ad-unit]').forEach(slot => {
            slots.add(slot);
        });

        // Legacy slots
        Object.keys(LEGACY_SLOTS).forEach(slotId => {

            document.querySelectorAll(
                '[id="' + slotId + '"]'
            ).forEach(slot => {

                slots.add(slot);

            });

        });

        slots.forEach(slot => {
            loadSlot(slot);
        });

    }


    /* =====================================================
       12. RESPONSIVE BANNER OBSERVER
       ===================================================== */

    function observeBannerSizes() {

        if (!('ResizeObserver' in window)) {

            window.addEventListener(
                'resize',
                resizeAllBanners
            );

            return;

        }

        const observer = new ResizeObserver(entries => {

            entries.forEach(entry => {

                const slot = entry.target;

                const iframe = slot.querySelector('iframe');

                if (!iframe) return;

                const format = slot.dataset.adFormat;
                const ad = ADSTERRA_ADS[format];

                if (!ad || ad.type !== 'banner') {
                    return;
                }

                resizeBanner(slot, iframe, ad);

            });

        });

        document.querySelectorAll('.adsterra-slot').forEach(slot => {
            observer.observe(slot);
        });

        window.__NOVELVERSE_ADS_RESIZE_OBSERVER__ = observer;

    }


    /* =====================================================
       13. RESIZE ALL BANNERS
       ===================================================== */

    function resizeAllBanners() {

        document.querySelectorAll('.adsterra-slot').forEach(slot => {

            const iframe = slot.querySelector('iframe');

            if (!iframe) return;

            const format = slot.dataset.adFormat;
            const ad = ADSTERRA_ADS[format];

            if (!ad || ad.type !== 'banner') {
                return;
            }

            resizeBanner(slot, iframe, ad);

        });

    }


    /* =====================================================
       14. DYNAMIC SLOT DETECTION
       
       reader.js စတဲ့ JavaScript ဖိုင်တွေက နောက်မှ
       ထည့်သွင်းလိုက်တဲ့ Ad Slot တွေကိုလည်း ရှာပေးမည်။
       ===================================================== */

    function processAddedNode(node) {

        if (!node || node.nodeType !== 1) {
            return;
        }

        // Added node itself
        if (
            node.matches &&
            (
                node.matches('[data-ad-unit]') ||
                LEGACY_SLOTS[node.id]
            )
        ) {

            loadSlot(node);

        }

        // Slots inside added node
        if (node.querySelectorAll) {

            const descendants = node.querySelectorAll(
                '[data-ad-unit], [id]'
            );

            descendants.forEach(slot => {

                if (
                    slot.hasAttribute('data-ad-unit') ||
                    LEGACY_SLOTS[slot.id]
                ) {

                    loadSlot(slot);

                }

            });

        }

    }


    function observeDynamicSlots() {

        if (!document.body) return;

        const observer = new MutationObserver(mutations => {

            mutations.forEach(mutation => {

                mutation.addedNodes.forEach(node => {
                    processAddedNode(node);
                });

            });

        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });

        window.__NOVELVERSE_ADS_MUTATION_OBSERVER__ = observer;

    }


    /* =====================================================
       15. PUBLIC AD LOADER
       ===================================================== */

    window.NovelVerseAds = {

        /*
         * Load a slot manually.
         *
         * Example:
         * NovelVerseAds.load('my-ad-slot', '300x250');
         */

        load: function (slotId, format) {

            const slot = document.getElementById(slotId);

            if (!slot) {

                console.warn(
                    '[NovelVerse Ads] Slot not found:',
                    slotId
                );

                return;

            }

            if (!ADSTERRA_ADS[format]) {

                console.warn(
                    '[NovelVerse Ads] Invalid format:',
                    format
                );

                return;

            }

            slot.dataset.adUnit = format;

            loadSlot(slot, format);

        },


        /*
         * Reload an existing slot.
         *
         * သတိပြုရန်:
         * Reload လုပ်ခြင်းက Ad Request အသစ်ဖြစ်နိုင်သည်။
         */

        reload: function (slotId) {

            const slot = document.getElementById(slotId);

            if (!slot) return;

            const format = getSlotFormat(slot);

            if (!format || !ADSTERRA_ADS[format]) {
                return;
            }

            slot.dataset.adLoaded = 'false';
            slot.replaceChildren();

            loadSlot(slot, format);

        },


        /*
         * Load all available slots again.
         * Already loaded slots will be skipped.
         */

        loadAll: function () {

            loadAllAdSlots();

        },


        /*
         * Available ad formats.
         */

        getFormats: function () {

            return Object.keys(ADSTERRA_ADS);

        },


        /*
         * Check whether a slot has been loaded.
         */

        isLoaded: function (slotId) {

            const slot = document.getElementById(slotId);

            return !!(
                slot &&
                slot.dataset.adLoaded === 'true'
            );

        }

    };


    /* =====================================================
       16. INITIALIZE
       ===================================================== */

    function initializeAds() {

        loadAllAdSlots();

        observeDynamicSlots();

        observeBannerSizes();

        console.log(
            '[NovelVerse Ads] Version 3.0 initialized.'
        );

        console.log(
            '[NovelVerse Ads] Popunder: OFF | Smartlink: OFF | Social Bar: OFF'
        );

    }


    if (document.readyState === 'loading') {

        document.addEventListener(
            'DOMContentLoaded',
            initializeAds,
            { once: true }
        );

    } else {

        initializeAds();

    }

})();
