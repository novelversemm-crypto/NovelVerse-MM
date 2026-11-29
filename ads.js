
/* =========================================================
   NOVELVERSE MM — ADSTERRA MONETIZATION SYSTEM
   Version: 2.0
   Ad Formats:
   - Native Banner
   - Banner 728x90
   - Banner 468x60
   - Banner 300x250
   - Banner 320x50
   - Banner 160x600

   Popunder: DISABLED
   Smartlink: DISABLED
   Social Bar: DISABLED
   ========================================================= */

(function () {
    'use strict';

    /* =====================================================
       01. ADSTERRA CONFIGURATION
       ===================================================== */

    const ADSTERRA_ADS = {

        native: {
            type: 'native',
            key: '372f446d4356df7eafe748842152e836',
            width: 300,
            height: 250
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
       02. EXISTING HTML SLOT MAPPING
       ===================================================== */

    const LEGACY_SLOTS = {

        // Main slots
        'ad-slot-header': '728x90',
        'ad-slot-middle': '468x60',
        'ad-slot-bottom': '320x50',

        // Home page
        'ad-slot-hero': 'native',
        'ad-slot-status': '300x250',
        'ad-slot-grid': 'native',
        'ad-slot-popular': '300x250',

        // Additional slots
        'ad-slot-popular-bottom': '468x60',
        'ad-slot-grid-bottom': '300x250',

        // Sidebar
        'ad-slot-sidebar': '160x600'

    };


    /* =====================================================
       03. AD SLOT STYLING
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

        if (ad.type === 'native') {
            slot.style.height = 'auto';
            slot.style.minHeight = '0';
        } else {
            slot.style.height = ad.height + 'px';
        }

    }


    /* =====================================================
       04. CREATE ISOLATED AD IFRAME
       Prevent atOptions conflicts between banner units.
       ===================================================== */

    function createAdIframe(slot, format) {

        const ad = ADSTERRA_ADS[format];

        if (!ad) {
            console.warn('[NovelVerse Ads] Unknown format:', format);
            return;
        }

        // Prevent duplicate loading
        if (slot.dataset.adLoaded === 'true') {
            return;
        }

        slot.dataset.adLoaded = 'true';

        prepareSlot(slot, ad);

        const iframe = document.createElement('iframe');

        iframe.title = 'Advertisement';

        iframe.style.display = 'block';
        iframe.style.width = '100%';
        iframe.style.maxWidth = ad.width + 'px';
        iframe.style.height = ad.height + 'px';
        iframe.style.border = '0';
        iframe.style.margin = '0 auto';
        iframe.style.padding = '0';
        iframe.style.overflow = 'hidden';

        iframe.setAttribute('scrolling', 'no');

        iframe.setAttribute(
            'loading',
            slot.dataset.adLoading || 'lazy'
        );

        iframe.setAttribute(
            'referrerpolicy',
            'strict-origin-when-cross-origin'
        );

        iframe.style.colorScheme = 'normal';

        // Each ad runs inside its own iframe.
        // This prevents global atOptions conflicts.

        if (ad.type === 'native') {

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

                        html, body {
                            margin: 0;
                            padding: 0;
                            width: 100%;
                            min-height: 0;
                            overflow: hidden;
                            background: transparent;
                        }

                        #container-${ad.key} {
                            width: 100%;
                            min-height: 0;
                            margin: 0 auto;
                        }
                    </style>
                </head>

                <body>

                    <div id="container-${ad.key}"></div>

                    <script
                        async
                        data-cfasync="false"
                        src="https://bauval.org/21/${ad.key}">
                    <\/script>

                </body>
                </html>
            `;

        } else {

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
                        html, body {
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

        slot.replaceChildren(iframe);

    }


    /* =====================================================
       05. FIND AND LOAD AD SLOTS
       ===================================================== */

    function loadAllAdSlots() {

        const slots = new Set();

        // Find modern data-ad-unit slots
        document.querySelectorAll('[data-ad-unit]').forEach(slot => {
            slots.add(slot);
        });

        // Find existing NovelVerse slots
        Object.keys(LEGACY_SLOTS).forEach(slotId => {

            document.querySelectorAll(
                '[id="' + slotId + '"]'
            ).forEach(slot => {

                slots.add(slot);

            });

        });


        // Load each ad
        slots.forEach(slot => {

            const format =
                slot.dataset.adUnit ||
                LEGACY_SLOTS[slot.id];

            if (!format) return;

            if (!ADSTERRA_ADS[format]) {
                console.warn(
                    '[NovelVerse Ads] Invalid ad unit:',
                    format
                );
                return;
            }

            createAdIframe(slot, format);

        });

    }


    /* =====================================================
       06. PUBLIC AD LOADER
       Can be used for dynamically added slots.
       ===================================================== */

    window.NovelVerseAds = {

        load: function (slotId, format) {

            const slot = document.getElementById(slotId);

            if (!slot) {
                console.warn(
                    '[NovelVerse Ads] Slot not found:',
                    slotId
                );
                return;
            }

            // Allow manual reload
            slot.dataset.adLoaded = 'false';

            createAdIframe(slot, format);

        },

        reload: function (slotId) {

            const slot = document.getElementById(slotId);

            if (!slot) return;

            const format =
                slot.dataset.adUnit ||
                LEGACY_SLOTS[slot.id];

            if (!format) return;

            slot.dataset.adLoaded = 'false';

            createAdIframe(slot, format);

        },

        getFormats: function () {

            return Object.keys(ADSTERRA_ADS);

        }

    };


    /* =====================================================
       07. INITIALIZE
       ===================================================== */

    function initializeAds() {

        loadAllAdSlots();

        console.log(
            '[NovelVerse Ads] Ad system initialized.'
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
