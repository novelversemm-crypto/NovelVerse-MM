
/* =========================================================
   NOVELVERSE MM — HOME PAGE APPLICATION
   Version: 2.0

   Features:
   - GitHub Novel Data Fetching
   - Novel Data Cache
   - Featured Hero
   - Latest Novel Updates
   - Popular Novels
   - Popular API Fallback
   - Continue Reading
   - Safe Novel Cover Handling
   - Secure Novel Card Navigation

   Data Source:
   ./content/novels.json

   Backend:
   authApiRequest('getPopularNovels')

   IMPORTANT:
   - Does not modify GitHub novel data.
   - Does not modify chapter data.
   - Does not modify Admin functions.
   ========================================================= */

(function () {

    'use strict';


    /* =====================================================
       01. NOVEL DATA CACHE
       ===================================================== */

    let novelsDataCache = null;
    let novelsDataPromise = null;


    /* =====================================================
       02. CONFIGURATION
       ===================================================== */

    const CONFIG = {

        NOVEL_DATA_URL: './content/novels.json',

        LATEST_LIMIT: 6,

        POPULAR_LIMIT: 6,

        HERO_DESCRIPTION_LIMIT: 90,

        FALLBACK_IMAGE: './favicon.png',

        CONTINUE_READING_KEY: 'novelverse_last_read'

    };


    /* =====================================================
       03. INITIALIZE
       ===================================================== */

    document.addEventListener('DOMContentLoaded', async function () {

        await Promise.allSettled([

            loadFeaturedHero(),

            loadLatestUpdates(),

            loadPopularNovels(),

            loadContinueReading()

        ]);

        console.log(
            '[NovelVerse] Home page initialized.'
        );

    }, { once: true });


    /* =====================================================
       04. HELPER FUNCTIONS
       ===================================================== */


    // HTML Injection ကာကွယ်ရန်

    function escapeHtml(text) {

        return String(text ?? '').replace(
            /[&<>"']/g,
            function (char) {

                const entities = {

                    '&': '&amp;',
                    '<': '&lt;',
                    '>': '&gt;',
                    '"': '&quot;',
                    "'": '&#039;'

                };

                return entities[char];

            }
        );

    }


    // Novel Image URL စစ်ဆေးရန်

    function getSafeNovelImageUrl(url) {

        if (!url) return '';

        try {

            const parsedUrl = new URL(
                String(url),
                window.location.origin
            );

            if (
                parsedUrl.protocol !== 'https:' &&
                parsedUrl.protocol !== 'http:'
            ) {

                return '';

            }

            return parsedUrl.href;

        } catch (err) {

            return '';

        }

    }


    // Novel Image ရယူရန်

    function getNovelImage(novel) {

        const imageUrl = getSafeNovelImageUrl(
            novel?.coverUrl
        );

        return imageUrl || CONFIG.FALLBACK_IMAGE;

    }


    // Novel Image Error ဖြစ်ပါက Fallback ပြရန်

    function getImageFallbackAttribute() {

        return `onerror="this.onerror=null;this.src='${CONFIG.FALLBACK_IMAGE}';"`;

    }


    // Novel Detail URL

    function getNovelDetailUrl(novel) {

        const novelId = String(
            novel?.slug ||
            novel?.id ||
            ''
        ).trim();

        if (!novelId) {

            return 'search.html';

        }

        return 'novel.html?id=' +
            encodeURIComponent(novelId);

    }


    // Novel Slug

    function getNovelSlug(novel) {

        return String(
            novel?.slug ||
            novel?.id ||
            ''
        ).trim();

    }


    // Date Timestamp

    function getNovelTimestamp(novel) {

        const dateValue = novel?.createdAt || 0;

        const timestamp = new Date(
            dateValue
        ).getTime();

        return Number.isFinite(timestamp)
            ? timestamp
            : 0;

    }


    // View Count Format

    function formatNovelViews(views) {

        const count = Number(views) || 0;

        return Math.max(0, count).toLocaleString('en-US');

    }


    // Novel Status

    function getNovelStatus(novel) {

        return String(
            novel?.status || 'Ongoing'
        ).trim();

    }


    // Novel Genre

    function getNovelGenre(novel) {

        return String(
            novel?.genre || 'Novel'
        ).trim();

    }


    /* =====================================================
       05. FETCH NOVEL DATA FROM GITHUB
       ===================================================== */

    async function fetchNovelsFromGitHub() {

        // Cache ရှိပြီးသားဆို ပြန်အသုံးပြုမည်

        if (novelsDataCache !== null) {

            return novelsDataCache;

        }


        // Fetch လုပ်နေဆဲဆို ထပ်မံ Request မလုပ်ပါ

        if (novelsDataPromise) {

            return novelsDataPromise;

        }


        novelsDataPromise = (async function () {

            try {

                const requestUrl =
                    CONFIG.NOVEL_DATA_URL +
                    '?_=' +
                    Date.now();


                const response = await fetch(requestUrl, {

                    method: 'GET',

                    cache: 'no-store',

                    headers: {
                        'Accept': 'application/json'
                    }

                });


                if (!response.ok) {

                    throw new Error(
                        'Novel Data Request Failed: ' +
                        response.status
                    );

                }


                const data = await response.json();

                let novels = [];


                // JSON Array ဖြစ်ပါက

                if (Array.isArray(data)) {

                    novels = data;

                }


                // JSON Object ဖြစ်ပါက

                else if (
                    data &&
                    typeof data === 'object'
                ) {

                    // { novels: [...] } ပုံစံကိုလည်း လက်ခံမည်

                    if (Array.isArray(data.novels)) {

                        novels = data.novels;

                    } else {

                        novels = Object.keys(data).map(
                            function (key) {

                                const novel = data[key];

                                if (
                                    !novel ||
                                    typeof novel !== 'object' ||
                                    Array.isArray(novel)
                                ) {

                                    return null;

                                }

                                return {

                                    ...novel,

                                    id: novel.id || key

                                };

                            }
                        ).filter(Boolean);

                    }

                }


                // Invalid Data များ ဖယ်ရှားမည်

                novels = novels.filter(function (novel) {

                    return (
                        novel &&
                        typeof novel === 'object' &&
                        !Array.isArray(novel)
                    );

                });


                // Novel အသစ်များကို ရှေ့ဆုံးထားမည်

                novels.sort(function (a, b) {

                    return (
                        getNovelTimestamp(b) -
                        getNovelTimestamp(a)
                    );

                });


                // Cache သိမ်းမည်

                novelsDataCache = novels;

                return novels;


            } catch (err) {

                console.error(
                    '[NovelVerse] Error fetching novel data:',
                    err
                );


                // Error ဖြစ်ပါက နောက်တစ်ကြိမ် ပြန် Fetch လုပ်နိုင်ရန်

                novelsDataPromise = null;

                throw err;

            }

        })();


        return novelsDataPromise;

    }


    /* =====================================================
       06. LOAD FEATURED NOVEL
       HERO BANNER
       ===================================================== */

    async function loadFeaturedHero() {

        try {

            const novels = await fetchNovelsFromGitHub();

            if (!novels.length) {

                console.warn(
                    '[NovelVerse] No featured novel available.'
                );

                return;

            }


            const novel = novels[0];


            const heroImg = document.getElementById(
                'hero-img'
            );

            const heroTitle = document.getElementById(
                'hero-title'
            );

            const heroDesc = document.getElementById(
                'hero-desc'
            );

            const heroLink = document.getElementById(
                'hero-link'
            );


            // Hero Image

            if (heroImg) {

                const imageUrl = getSafeNovelImageUrl(
                    novel.coverUrl
                );

                if (imageUrl) {

                    heroImg.onerror = function () {

                        this.onerror = null;

                        this.src = CONFIG.FALLBACK_IMAGE;

                    };

                    heroImg.src = imageUrl;

                    heroImg.alt = String(
                        novel.title || 'Featured Novel'
                    );

                }

            }


            // Hero Title

            if (heroTitle) {

                heroTitle.textContent =
                    novel.title || 'Featured Novel';

            }


            // Hero Description

            if (heroDesc) {

                const synopsis = String(
                    novel.synopsis || ''
                ).trim();

                if (synopsis) {

                    heroDesc.textContent =
                        synopsis.substring(
                            0,
                            CONFIG.HERO_DESCRIPTION_LIMIT
                        ) +
                        (
                            synopsis.length >
                            CONFIG.HERO_DESCRIPTION_LIMIT
                                ? '...'
                                : ''
                        );

                } else {

                    heroDesc.textContent =
                        'အသေးစိတ် ဖတ်ရှုရန်...';

                }

            }


            // Hero Link

            if (heroLink) {

                heroLink.href = getNovelDetailUrl(novel);

            }


        } catch (err) {

            console.error(
                '[NovelVerse] Error loading featured hero:',
                err
            );

        }

    }


    /* =====================================================
       07. LOAD LATEST NOVEL UPDATES
       ===================================================== */

    async function loadLatestUpdates() {

        const gridContainer = document.getElementById(
            'latest-updates-grid'
        );

        if (!gridContainer) return;


        try {

            const novels = await fetchNovelsFromGitHub();


            // Novel မရှိသေးပါက

            if (!novels.length) {

                gridContainer.innerHTML = `

                    <p style="
                        color:#888;
                        font-size:0.85rem;
                        grid-column:1 / -1;
                        text-align:center;
                    ">
                        နိုဗယ်များ မရှိသေးပါ။
                    </p>

                `;

                return;

            }


            let htmlContent = '';


            // နောက်ဆုံးထွက် Novel ၆ အုပ်

            novels.slice(
                0,
                CONFIG.LATEST_LIMIT
            ).forEach(function (novel) {


                const title = escapeHtml(
                    novel.title || 'Untitled'
                );

                const genre = escapeHtml(
                    getNovelGenre(novel)
                );

                const status = escapeHtml(
                    getNovelStatus(novel)
                );

                const imageUrl = escapeHtml(
                    getNovelImage(novel)
                );

                const novelUrl = escapeHtml(
                    getNovelDetailUrl(novel)
                );


                htmlContent += `

                    <div
                        class="novel-card"
                        data-novel-url="${novelUrl}"
                        role="link"
                        tabindex="0"
                        aria-label="Read ${title}"
                        style="cursor:pointer;"
                    >

                        <div
                            class="card-cover-wrapper"
                            style="
                                position:relative;
                                overflow:hidden;
                                border-radius:8px;
                            "
                        >

                            <img
                                src="${imageUrl}"
                                alt="${title}"
                                ${getImageFallbackAttribute()}
                                style="
                                    width:100%;
                                    height:160px;
                                    object-fit:cover;
                                    display:block;
                                "
                                loading="lazy"
                                decoding="async"
                            >


                            <span
                                class="badge"
                                style="
                                    position:absolute;
                                    top:6px;
                                    right:6px;
                                    background:rgba(46,193,172,0.88);
                                    color:#fff;
                                    font-size:10px;
                                    padding:3px 7px;
                                    border-radius:4px;
                                    max-width:85%;
                                    overflow:hidden;
                                    text-overflow:ellipsis;
                                    white-space:nowrap;
                                "
                            >
                                ${status}
                            </span>

                        </div>


                        <div
                            class="card-info"
                            style="padding:6px 2px;"
                        >

                            <h4
                                style="
                                    font-size:0.85rem;
                                    font-weight:600;
                                    margin:4px 0 2px 0;
                                    white-space:nowrap;
                                    overflow:hidden;
                                    text-overflow:ellipsis;
                                "
                            >
                                ${title}
                            </h4>


                            <span
                                style="
                                    font-size:0.7rem;
                                    color:#a8b3cf;
                                "
                            >
                                ${genre}
                            </span>

                        </div>

                    </div>

                `;

            });


            gridContainer.innerHTML = htmlContent;


        } catch (err) {

            console.error(
                '[NovelVerse] Error loading latest updates:',
                err
            );


            gridContainer.innerHTML = `

                <div style="
                    grid-column:1 / -1;
                    text-align:center;
                    padding:20px;
                    color:#ff6b6b;
                    font-size:0.85rem;
                ">

                    <p style="margin-bottom:8px;">

                        ⚠️ Novel Data ရယူ၍ မရပါ။

                        အင်တာနက် Connection ကို
                        စစ်ဆေးပေးပါ။

                    </p>


                    <button
                        type="button"
                        onclick="window.location.reload()"
                        style="
                            background:#9b78ff;
                            color:white;
                            border:none;
                            padding:8px 14px;
                            border-radius:6px;
                            cursor:pointer;
                            font-size:0.8rem;
                        "
                    >
                        ပြန်လည် ကြိုးစားမည်
                    </button>

                </div>

            `;

        }

    }


    /* =====================================================
       08. FETCH POPULAR NOVELS FROM BACKEND
       ===================================================== */

    async function fetchPopularNovelsFromBackend() {

        // auth.js API Function ရှိမရှိ စစ်မည်

        if (
            typeof window.authApiRequest !== 'function'
        ) {

            throw new Error(
                'authApiRequest() not found. Check auth.js.'
            );

        }


        const result = await window.authApiRequest(

            'getPopularNovels',

            {}

        );


        if (
            !result ||
            result.success !== true
        ) {

            throw new Error(

                result?.message ||
                result?.error ||
                'Popular Novels API failed.'

            );

        }


        if (!Array.isArray(result.novels)) {

            throw new Error(
                'Invalid Popular Novels response.'
            );

        }


        return result.novels;

    }


    /* =====================================================
       09. MATCH POPULAR NOVELS WITH GITHUB DATA
       ===================================================== */

    function matchPopularNovels(popularData, allNovels) {

        if (
            !Array.isArray(popularData) ||
            !Array.isArray(allNovels)
        ) {

            return [];

        }


        // Slug အလိုက် Novel ရှာရန် Map

        const novelMap = new Map();


        allNovels.forEach(function (novel) {

            const slug = getNovelSlug(novel);

            if (slug) {

                novelMap.set(slug, novel);

            }

        });


        // Backend Rank အလိုက် Sort လုပ်မည်

        return [...popularData]

            .sort(function (a, b) {

                return (
                    Number(a.rank || 999) -
                    Number(b.rank || 999)
                );

            })


            .map(function (item) {

                const slug = String(
                    item.slug || ''
                ).trim();

                const novel = novelMap.get(slug);

                if (!novel) return null;


                return {

                    ...novel,

                    popularRank:
                        Number(item.rank) || 0,

                    viewCount:
                        Math.max(
                            0,
                            Number(item.views) || 0
                        )

                };

            })


            .filter(Boolean)

            .slice(0, CONFIG.POPULAR_LIMIT);

    }


    /* =====================================================
       10. LOCAL POPULAR FALLBACK
       
       Backend API မရပါက novels.json ထဲမှာ
       views / viewCount ရှိမရှိ စစ်မည်။
       ===================================================== */

    function getLocalPopularNovels(allNovels) {

        if (!Array.isArray(allNovels)) {
            return [];
        }


        const hasViewData = allNovels.some(
            function (novel) {

                return (
                    novel.views !== undefined ||
                    novel.viewCount !== undefined
                );

            }
        );


        // View Count လုံးဝမရှိပါက Rank မဖန်တီးပါ

        if (!hasViewData) {

            return [];

        }


        return allNovels

            .map(function (novel) {

                const views = Math.max(

                    0,

                    Number(
                        novel.views ??
                        novel.viewCount ??
                        0
                    ) || 0

                );


                return {

                    ...novel,

                    viewCount: views

                };

            })


            .sort(function (a, b) {

                return b.viewCount - a.viewCount;

            })


            .slice(0, CONFIG.POPULAR_LIMIT)


            .map(function (novel, index) {

                return {

                    ...novel,

                    popularRank: index + 1

                };

            });

    }


    /* =====================================================
       11. RENDER POPULAR NOVELS
       ===================================================== */

    function renderPopularNovels(novels) {

        const popularContainer = document.getElementById(
            'popular-list'
        );

        if (!popularContainer) return;


        if (
            !Array.isArray(novels) ||
            novels.length === 0
        ) {

            popularContainer.innerHTML = `

                <div style="
                    text-align:center;
                    padding:20px;
                    color:#888;
                    font-size:0.85rem;
                ">

                    လက်ရှိ လူကြိုက်များသော Novel
                    မရှိသေးပါ။

                </div>

            `;

            return;

        }


        let htmlContent = '';


        novels.forEach(function (novel, index) {


            const rank = Number(
                novel.popularRank || index + 1
            );

            const title = escapeHtml(
                novel.title || 'Untitled'
            );

            const genre = escapeHtml(
                getNovelGenre(novel)
            );

            const status = escapeHtml(
                getNovelStatus(novel)
            );

            const views = formatNovelViews(
                novel.viewCount
            );

            const imageUrl = escapeHtml(
                getNovelImage(novel)
            );

            const novelUrl = escapeHtml(
                getNovelDetailUrl(novel)
            );


            htmlContent += `

                <div
                    class="popular-item"
                    data-novel-url="${novelUrl}"
                    role="link"
                    tabindex="0"
                    aria-label="Read ${title}"
                    style="
                        display:flex;
                        align-items:center;
                        gap:12px;
                        margin-bottom:12px;
                        cursor:pointer;
                    "
                >

                    <!-- Rank -->

                    <span style="
                        font-size:1.1rem;
                        font-weight:700;
                        color:#ffc96b;
                        min-width:24px;
                        text-align:center;
                    ">
                        #${rank}
                    </span>


                    <!-- Cover -->

                    <img
                        src="${imageUrl}"
                        alt="${title}"
                        ${getImageFallbackAttribute()}
                        style="
                            width:45px;
                            height:60px;
                            object-fit:cover;
                            border-radius:6px;
                            flex-shrink:0;
                        "
                        loading="lazy"
                        decoding="async"
                    >


                    <!-- Novel Information -->

                    <div style="
                        flex:1;
                        overflow:hidden;
                        min-width:0;
                    ">

                        <h4 style="
                            font-size:0.9rem;
                            font-weight:600;
                            margin:0 0 3px 0;
                            white-space:nowrap;
                            overflow:hidden;
                            text-overflow:ellipsis;
                        ">
                            ${title}
                        </h4>


                        <p style="
                            font-size:0.75rem;
                            color:#a8b3cf;
                            margin:0 0 4px 0;
                            white-space:nowrap;
                            overflow:hidden;
                            text-overflow:ellipsis;
                        ">

                            ${genre}

                            •

                            <span style="color:#2ec1ac;">
                                ${status}
                            </span>

                        </p>


                        <!-- View Count -->

                        <span style="
                            font-size:0.72rem;
                            color:#999;
                            display:inline-flex;
                            align-items:center;
                            gap:5px;
                        ">

                            <i class="fa-solid fa-eye"></i>

                            ${views} Views

                        </span>

                    </div>


                    <!-- Arrow -->

                    <i
                        class="fa-solid fa-chevron-right"
                        style="
                            font-size:0.8rem;
                            color:#666;
                            flex-shrink:0;
                        "
                    ></i>

                </div>

            `;

        });


        popularContainer.innerHTML = htmlContent;

    }


    /* =====================================================
       12. LOAD POPULAR NOVELS
       ===================================================== */

    async function loadPopularNovels() {

        const popularContainer = document.getElementById(
            'popular-list'
        );

        if (!popularContainer) return;


        try {

            // GitHub Novel Data နှင့် Backend Views
            // ကို တစ်ပြိုင်နက် ရယူမည်

            const [allNovels, popularData] = await Promise.all([

                fetchNovelsFromGitHub(),

                fetchPopularNovelsFromBackend()

            ]);


            if (!allNovels.length) {

                renderPopularNovels([]);

                return;

            }


            // Slug ဖြင့် Novel နှင့် View Count တွဲမည်

            const popularNovels = matchPopularNovels(

                popularData,

                allNovels

            );


            renderPopularNovels(popularNovels);


        } catch (err) {

            console.error(
                '[NovelVerse] Error loading popular novels:',
                err
            );


            /*
             * Backend API မရပါက novels.json ထဲက
             * views / viewCount ကို စစ်ဆေးမည်။
             */

            try {

                const allNovels =
                    await fetchNovelsFromGitHub();


                const fallbackNovels =
                    getLocalPopularNovels(allNovels);


                if (fallbackNovels.length) {

                    renderPopularNovels(
                        fallbackNovels
                    );

                    console.info(
                        '[NovelVerse] Using local popular fallback.'
                    );

                    return;

                }


            } catch (fallbackError) {

                console.error(
                    '[NovelVerse] Popular fallback failed:',
                    fallbackError
                );

            }


            // View Data မရှိပါက မှားယွင်းသော Rank မပြရန်

            popularContainer.innerHTML = `

                <div style="
                    text-align:center;
                    padding:20px;
                    color:#888;
                    font-size:0.85rem;
                ">

                    <i
                        class="fa-solid fa-circle-exclamation"
                        style="
                            display:block;
                            font-size:1.3rem;
                            margin-bottom:8px;
                            color:#ffc96b;
                        "
                    ></i>


                    လူကြိုက်များသော Novel များကို
                    ယခုအချိန်တွင် ရယူ၍မရပါ။

                </div>

            `;

        }

    }


    /* =====================================================
       13. LOAD CONTINUE READING
       LOCAL STORAGE
       ===================================================== */

    async function loadContinueReading() {

        const continueSection = document.getElementById(
            'continue-reading-section'
        );

        const continueCard = document.getElementById(
            'continue-card'
        );


        if (
            !continueSection ||
            !continueCard
        ) {

            return;

        }


        try {

            const savedData = localStorage.getItem(
                CONFIG.CONTINUE_READING_KEY
            );


            if (!savedData) {

                continueSection.style.display = 'none';

                return;

            }


            const lastRead = JSON.parse(savedData);


            if (
                !lastRead ||
                typeof lastRead !== 'object' ||
                !lastRead.novelId
            ) {

                continueSection.style.display = 'none';

                return;

            }


            const novelTitle = escapeHtml(
                lastRead.novelTitle || 'Untitled'
            );


            const chapterNumber = escapeHtml(
                lastRead.chapterNumber ?? ''
            );


            const novelId = String(
                lastRead.novelId
            );


            const chapterId = String(
                lastRead.chapterId || ''
            );


            /*
             * Reader URL Parameters ကို မူလပုံစံအတိုင်း
             * ထိန်းသိမ်းထားသည်။
             *
             * reader.html?id=chapterId
             * &novel_id=novelId
             * &chapter=chapterNumber
             */

            const params = new URLSearchParams({

                id: chapterId,

                novel_id: novelId,

                chapter: String(
                    lastRead.chapterNumber || ''
                )

            });


            const readerUrl =
                'reader.html?' + params.toString();


            continueSection.style.display = 'block';


            continueCard.innerHTML = `

                <div style="
                    display:flex;
                    align-items:center;
                    justify-content:space-between;
                    gap:10px;
                    background:rgba(255,255,255,0.05);
                    padding:10px 14px;
                    border-radius:10px;
                    border:1px solid rgba(255,255,255,0.08);
                ">

                    <div style="
                        display:flex;
                        align-items:center;
                        gap:10px;
                        min-width:0;
                        flex:1;
                    ">

                        <i
                            class="fa-solid fa-book-bookmark"
                            style="
                                font-size:1.2rem;
                                color:#9b78ff;
                                flex-shrink:0;
                            "
                        ></i>


                        <div style="
                            min-width:0;
                        ">

                            <h4 style="
                                font-size:0.85rem;
                                margin:0;
                                font-weight:600;
                                overflow:hidden;
                                text-overflow:ellipsis;
                                white-space:nowrap;
                            ">
                                ${novelTitle}
                            </h4>


                            <span style="
                                font-size:0.75rem;
                                color:#a8b3cf;
                            ">
                                Chapter ${chapterNumber}
                            </span>

                        </div>

                    </div>


                    <a
                        href="${escapeHtml(readerUrl)}"
                        class="btn-primary"
                        style="
                            padding:6px 12px;
                            font-size:0.75rem;
                            border-radius:6px;
                            text-decoration:none;
                            white-space:nowrap;
                            flex-shrink:0;
                        "
                    >

                        ဆက်ဖတ်မည်

                    </a>

                </div>

            `;


        } catch (err) {

            console.error(
                '[NovelVerse] Error loading continue reading:',
                err
            );


            continueSection.style.display = 'none';

            continueCard.innerHTML = '';

        }

    }


    /* =====================================================
       14. NOVEL CARD NAVIGATION
       CLICK
       ===================================================== */

    document.addEventListener('click', function (event) {

        if (!(event.target instanceof Element)) {
            return;
        }


        const card = event.target.closest(
            '[data-novel-url]'
        );


        if (!card) return;


        // Link / Button အတွင်း Click ဖြစ်ပါက မနှောင့်ယှက်ရန်

        if (
            event.target.closest('a, button')
        ) {

            return;

        }


        const url = card.dataset.novelUrl;

        if (url) {

            window.location.href = url;

        }

    });


    /* =====================================================
       15. NOVEL CARD NAVIGATION
       KEYBOARD
       ===================================================== */

    document.addEventListener('keydown', function (event) {

        if (
            event.key !== 'Enter' &&
            event.key !== ' '
        ) {

            return;

        }


        if (!(event.target instanceof Element)) {
            return;
        }


        const card = event.target.closest(
            '[data-novel-url]'
        );


        if (!card) return;


        // Link / Button ကို မနှောင့်ယှက်ရန်

        if (
            event.target.closest('a, button')
        ) {

            return;

        }


        event.preventDefault();


        const url = card.dataset.novelUrl;

        if (url) {

            window.location.href = url;

        }

    });


    /* =====================================================
       16. PUBLIC HOME PAGE API
       ===================================================== */

    window.NovelVerseHome = {

        // Novel Data ကို ပြန်ရယူရန်

        getNovels: function () {

            return fetchNovelsFromGitHub();

        },


        // Cache ကို ပြန်လည် Refresh လုပ်ရန်

        refreshNovels: async function () {

            novelsDataCache = null;

            novelsDataPromise = null;

            return fetchNovelsFromGitHub();

        },


        // Home Sections များကို ပြန် Load လုပ်ရန်

        refresh: async function () {

            novelsDataCache = null;

            novelsDataPromise = null;


            return Promise.allSettled([

                loadFeaturedHero(),

                loadLatestUpdates(),

                loadPopularNovels(),

                loadContinueReading()

            ]);

        }

    };


})();
