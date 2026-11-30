
let currentChapterId = null;
let currentNovelIdParam = null;
let currentChapterData = null;
let currentNovelData = null;
let currentFontSize = 15;

// ==================================================
// READER THEME SETTINGS
// ==================================================

const READER_THEME_KEY = 'novelverse_reader_theme';

let currentReaderTheme = 'dark';


// ==================================================
// PREMIUM SETTINGS
// ==================================================

const CHAPTER_UNLOCK_COST = 1;

let isUnlockingChapter = false;


// ==================================================
// READER INLINE ADS CONFIGURATION
// ==================================================

const READER_INLINE_ADS = [
    {
        id: 'reader-ad-position-first',
        slotId: 'ad-slot-reader-first',
        position: 1 / 3,
        minTextLength: 900,
        size: '468x60'
    },
    {
        id: 'reader-ad-position-middle',
        slotId: 'ad-slot-reader-middle',
        position: 2 / 3,
        minTextLength: 1500,
        size: '320x50'
    },
    {
        id: 'reader-ad-position-second',
        slotId: 'ad-slot-reader-second',
        position: 0.9,
        minTextLength: 2100,
        size: '468x60'
    }
];


// ==================================================
// INITIALIZATION
// ==================================================

document.addEventListener('DOMContentLoaded', () => {

    const urlParams = new URLSearchParams(window.location.search);

    currentChapterId = urlParams.get('id');
    currentNovelIdParam = urlParams.get('novel_id') || urlParams.get('novel');

    window.navigateToChapter = navigateToChapter;
    window.changeFontSize = changeFontSize;
    window.toggleReaderTheme = toggleReaderTheme;

    // Initialize Reader Theme
    initializeReaderTheme();

    hidePremiumPanel();
    hideReaderInlineAds();

    if (currentChapterId) {
        fetchChapterContent(currentChapterId, currentNovelIdParam);
    } else {
        showReaderMessage('စာစဉ် မရှိပါ။');
    }

});


// ==================================================
// HELPER FUNCTIONS
// ==================================================

function getElement(id) {
    return document.getElementById(id);
}


function showReaderMessage(message) {

    const contentBox = getElement('chapter-content');

    if (contentBox) {
        contentBox.style.display = 'block';
        contentBox.textContent = message;
    }

}


function isPremiumChapter(chapter) {

    // is_premium မပါလျှင် Free Chapter ဖြစ်သည်။
    return chapter?.is_premium === true;

}


function getReaderSession() {

    if (typeof window.getAuthSession !== 'function') {
        return null;
    }

    return window.getAuthSession();

}


function getReaderToken() {

    const session = getReaderSession();

    return session?.token || null;

}


async function callReaderApi(action, data = {}) {

    if (typeof window.authApiRequest !== 'function') {
        throw new Error('Authentication API ကို မချိတ်ဆက်ရသေးပါ။');
    }

    return await window.authApiRequest(action, data);

}


// ==================================================
// READER THEME SYSTEM
// ==================================================

function initializeReaderTheme() {

    let savedTheme = 'dark';

    try {

        savedTheme =
            localStorage.getItem(READER_THEME_KEY) || 'dark';

    } catch (error) {

        console.warn('Reader Theme Storage Error:', error);

    }

    applyReaderTheme(savedTheme);

}


// ==================================================
// APPLY READER THEME
// ==================================================

function applyReaderTheme(theme) {

    currentReaderTheme = theme === 'paper' ? 'paper' : 'dark';

    const body = document.body;
    const themeButton = getElement('reader-theme-toggle');

    if (!body) return;

    body.classList.toggle(
        'reader-paper-theme',
        currentReaderTheme === 'paper'
    );

    body.classList.toggle(
        'reader-dark-theme',
        currentReaderTheme === 'dark'
    );

    if (themeButton) {

        if (currentReaderTheme === 'paper') {

            themeButton.innerHTML =
                '<i class="fa-solid fa-moon"></i>';

            themeButton.title =
                'အမဲရောင် Background ပြန်ပြောင်းရန်';

            themeButton.setAttribute(
                'aria-label',
                'Switch to dark reading background'
            );

            themeButton.setAttribute('aria-pressed', 'true');

        } else {

            themeButton.innerHTML =
                '<i class="fa-solid fa-book-open"></i>';

            themeButton.title =
                'စာအုပ်စာရွက်ရောင် ပြောင်းရန်';

            themeButton.setAttribute(
                'aria-label',
                'Switch to paper reading background'
            );

            themeButton.setAttribute('aria-pressed', 'false');

        }

    }

}


// ==================================================
// TOGGLE READER THEME
// ==================================================

function toggleReaderTheme() {

    const newTheme = currentReaderTheme === 'dark'
        ? 'paper'
        : 'dark';

    applyReaderTheme(newTheme);

    try {

        localStorage.setItem(
            READER_THEME_KEY,
            newTheme
        );

    } catch (error) {

        console.warn('Unable to save Reader Theme:', error);

    }

}


// ==================================================
// READER INLINE ADS — HIDE
// ==================================================

function hideReaderInlineAds() {

    READER_INLINE_ADS.forEach(ad => {

        const section = getElement(ad.id);

        if (section) {
            section.style.display = 'none';
        }

    });

}


// ==================================================
// READER INLINE ADS — PREPARE
// ==================================================

function prepareReaderInlineAds() {

    const adSections = {};

    READER_INLINE_ADS.forEach(ad => {

        const section = getElement(ad.id);

        if (!section) return;

        // မူလနေရာကနေ ခဏဖယ်ထားမည်။
        section.remove();

        section.style.display = 'none';
        section.style.width = '100%';
        section.style.margin = '24px auto';
        section.style.boxSizing = 'border-box';
        section.style.justifyContent = 'center';
        section.style.alignItems = 'center';
        section.style.flexDirection = 'column';
        section.style.padding = '4px 0';

        const adContainer = getElement(ad.slotId);

        if (adContainer) {

            adContainer.dataset.adUnit = ad.size;

            adContainer.style.width = '100%';

            adContainer.style.maxWidth =
                ad.size === '468x60' ? '468px' : '320px';

        }

        adSections[ad.id] = section;

    });

    return adSections;

}


// ==================================================
// READER INLINE ADS — INSERT BY TEXT LENGTH
// ==================================================

function insertReaderInlineAds(
    contentBox,
    paragraphElements,
    totalTextLength,
    adSections
) {

    if (!contentBox || paragraphElements.length === 0) {
        return;
    }

    let previousInsertedIndex = -1;

    READER_INLINE_ADS.forEach(ad => {

        const section = adSections[ad.id];

        if (!section) return;

        if (totalTextLength < ad.minTextLength) {
            section.style.display = 'none';
            return;
        }

        const targetLength = totalTextLength * ad.position;

        let currentLength = 0;
        let targetIndex = -1;

        for (let i = 0; i < paragraphElements.length; i++) {

            currentLength += paragraphElements[i].textContent.length;

            if (currentLength >= targetLength) {
                targetIndex = i;
                break;
            }

        }

        if (targetIndex === -1) {
            targetIndex = paragraphElements.length - 1;
        }

        if (targetIndex <= previousInsertedIndex) {
            targetIndex = previousInsertedIndex + 1;
        }

        if (targetIndex >= paragraphElements.length) {
            section.style.display = 'none';
            return;
        }

        const targetParagraph = paragraphElements[targetIndex];

        if (!targetParagraph) {
            section.style.display = 'none';
            return;
        }

        section.style.display = 'flex';

        targetParagraph.after(section);

        previousInsertedIndex = targetIndex;

    });

}


// ==================================================
// NOVEL VIEWS — SESSION MANAGEMENT
// ==================================================

function getNovelViewSessionId() {

    const SESSION_KEY = 'novelverse_view_session';

    let sessionId = sessionStorage.getItem(SESSION_KEY);

    if (!sessionId) {

        sessionId = (
            window.crypto &&
            typeof window.crypto.randomUUID === 'function'
        )
            ? window.crypto.randomUUID()
            : 'session_' + Date.now() + '_' +
              Math.random().toString(36).slice(2);

        sessionStorage.setItem(SESSION_KEY, sessionId);

    }

    return sessionId;

}


// ==================================================
// NOVEL VIEWS — COUNT
// ==================================================

async function countNovelView(novelSlug) {

    if (!novelSlug) return;

    const slug = String(novelSlug).trim();

    if (!slug) return;

    const COUNTED_KEY = 'novelverse_viewed_' + slug;

    if (sessionStorage.getItem(COUNTED_KEY)) {
        return;
    }

    try {

        const sessionId = getNovelViewSessionId();

        const result = await callReaderApi(
            'incrementNovelView',
            {
                slug: slug,
                sessionId: sessionId
            }
        );

        if (result && result.success === true) {

            sessionStorage.setItem(COUNTED_KEY, '1');

            console.log(
                'Novel View Count:',
                slug,
                result.counted ? '+1' : 'Already counted',
                result.views ?? ''
            );

        } else {

            console.warn(
                'Novel View Count Failed:',
                result?.message || 'Unknown API Error'
            );

        }

    } catch (error) {

        console.warn('Novel View Count Error:', error);

    }

}


// ==================================================
// PREMIUM PANEL
// ==================================================

function hidePremiumPanel() {

    document.querySelectorAll(
        '.chapter-lock-section, #chapter-lock-section, #premium-lock-panel'
    ).forEach(panel => {
        panel.style.display = 'none';
    });

    const contentBox = getElement('chapter-content');

    if (contentBox) {
        contentBox.style.display = 'block';
    }

    hideReaderInlineAds();

}


function showPremiumPanel(chapter, message = '') {

    hideReaderInlineAds();

    const contentBox = getElement('chapter-content');

    if (contentBox) {
        contentBox.style.display = 'none';
        contentBox.innerHTML = '';
    }

    let panel = document.querySelector(
        '.chapter-lock-section, #chapter-lock-section, #premium-lock-panel'
    );

    if (!panel) {

        panel = document.createElement('section');

        panel.id = 'premium-lock-panel';
        panel.className = 'chapter-lock-section';

        if (contentBox?.parentNode) {
            contentBox.parentNode.insertBefore(panel, contentBox);
        }

    }

    panel.style.display = 'block';

    panel.innerHTML = `
        <div class="premium-lock-card">

            <div class="premium-lock-icon">
                <i class="fa-solid fa-lock"></i>
            </div>

            <h2>Premium Chapter</h2>

            <p>
                ဒီ Chapter ကို ဖတ်ရှုရန် Unlock လုပ်ပေးပါ။
            </p>

            <div class="premium-lock-price">
                <i class="fa-solid fa-coins"></i>
                <strong>${CHAPTER_UNLOCK_COST} Coin</strong>
            </div>

            <p id="reader-unlock-message" class="reader-unlock-message"></p>

            <button
                type="button"
                id="reader-unlock-btn"
                class="primary-btn"
            >
                <i class="fa-solid fa-unlock"></i>
                Unlock Chapter
            </button>

        </div>
    `;

    const messageBox = getElement('reader-unlock-message');

    if (messageBox) {
        messageBox.textContent = message;
    }

    const unlockButton = getElement('reader-unlock-btn');

    if (unlockButton) {

        unlockButton.addEventListener('click', () => {
            requestChapterUnlock();
        });

    }

}


function setUnlockMessage(message) {

    const messageBox = getElement('reader-unlock-message');

    if (messageBox) {
        messageBox.textContent = message;
    }

}


// ==================================================
// FETCH CHAPTER DATA
// ==================================================

async function fetchChapterContent(chapterId, novelId) {

    try {

        const response = await fetch(
            'content/novels.json?' + Date.now(),
            { cache: 'no-store' }
        );

        if (!response.ok) {
            throw new Error('Novel data could not be loaded.');
        }

        const data = await response.json();

        const novels = Array.isArray(data)
            ? data
            : Object.values(data);

        let foundChapter = null;
        let foundNovel = null;

        // 1. URL ထဲက Novel ID / Slug နဲ့ အရင်ရှာမည်

        if (novelId) {

            foundNovel = novels.find(n =>

                String(n.id) === String(novelId) ||
                String(n.slug) === String(novelId) ||
                (
                    n.title &&
                    n.title.toLowerCase() === String(novelId).toLowerCase()
                )

            );

            if (foundNovel && Array.isArray(foundNovel.chapters)) {

                foundChapter = foundNovel.chapters.find(c =>

                    String(c.chapter_number) === String(chapterId) ||
                    String(c.file) === String(chapterId) ||
                    String(c.id) === String(chapterId)

                );

            }

        }

        // 2. မတွေ့ပါက အခြား Novel များထဲမှာ ရှာမည်

        if (!foundChapter) {

            for (const novel of novels) {

                if (!Array.isArray(novel.chapters)) continue;

                const chapter = novel.chapters.find(c =>

                    String(c.chapter_number) === String(chapterId) ||
                    String(c.file) === String(chapterId) ||
                    String(c.id) === String(chapterId)

                );

                if (chapter) {

                    foundChapter = chapter;
                    foundNovel = novel;

                    break;

                }

            }

        }

        // 3. Chapter မတွေ့ပါက

        if (!foundChapter || !foundNovel) {

            showReaderMessage('စာစဉ် ရှာမတွေ့ပါ။');

            return;

        }

        currentChapterData = foundChapter;
        currentNovelData = foundNovel;

        // 3.5 Novel View Count (+1)

        countNovelView(foundNovel.slug || foundNovel.id);

        // 4. Chapter Title

        const headerTitle = getElement('reader-header-title');
        const chapterTitle = getElement('chapter-title');

        if (headerTitle) {
            headerTitle.textContent =
                `Chapter ${foundChapter.chapter_number}`;
        }

        if (chapterTitle) {
            chapterTitle.textContent =
                `Chapter ${foundChapter.chapter_number} - ${foundChapter.title || ''}`;
        }

        // 5. Novel Links

        const detailsBtn = getElement('novel-details-btn');
        const backBtn = getElement('back-to-novel-btn');

        const activeNovelId = foundNovel.slug || foundNovel.id;

        if (detailsBtn) {
            detailsBtn.href =
                `novel.html?id=${encodeURIComponent(activeNovelId)}`;
        }

        if (backBtn) {
            backBtn.href =
                `novel.html?id=${encodeURIComponent(activeNovelId)}`;
        }

        // 6. Previous / Next Navigation

        setupNavigationButtons(
            foundNovel,
            foundChapter.chapter_number
        );

        // 7. Free / Premium စစ်ဆေးခြင်း

        if (isPremiumChapter(foundChapter)) {

            await checkPremiumChapterAccess(foundChapter);

        } else {

            hidePremiumPanel();

            await loadChapterMarkdown(foundChapter);

        }

    } catch (error) {

        console.error('Fetch chapter content error:', error);

        showReaderMessage(
            'အချက်အလက်များ ရယူရာတွင် အမှားအယွင်း ဖြစ်ပေါ်ခဲ့ပါသည်။'
        );

    }

}


// ==================================================
// CHECK PREMIUM CHAPTER ACCESS
// ==================================================

async function checkPremiumChapterAccess(chapter) {

    const token = getReaderToken();

    if (!token) {

        showPremiumPanel(
            chapter,
            'Unlock လုပ်ရန် အကောင့်ဝင်ထားရန် လိုအပ်ပါသည်။'
        );

        return;

    }

    showPremiumPanel(
        chapter,
        'Chapter ဖတ်ခွင့် ရှိမရှိ စစ်ဆေးနေသည်...'
    );

    const unlockButton = getElement('reader-unlock-btn');

    if (unlockButton) {
        unlockButton.disabled = true;
    }

    try {

        const result = await callReaderApi(
            'checkChapterAccess',
            {
                token: token,
                novelSlug: currentNovelData.slug,
                chapterNumber: Number(chapter.chapter_number)
            }
        );

        if (!result || result.success !== true) {

            throw new Error(
                result?.message || 'Chapter Access စစ်ဆေး၍ မရပါ။'
            );

        }

        if (result.isPremium === false || result.hasAccess === true) {

            hidePremiumPanel();

            await loadChapterMarkdown(chapter);

            return;

        }

        showPremiumPanel(
            chapter,
            'ဒီ Chapter ကို ဖတ်ရန် Unlock လုပ်ပေးပါ။'
        );

    } catch (error) {

        console.error('Chapter access check error:', error);

        showPremiumPanel(
            chapter,
            error.message || 'Chapter Access စစ်ဆေးရာတွင် အမှားဖြစ်နေပါသည်။'
        );

    }

}


// ==================================================
// LOAD MARKDOWN CONTENT
// ==================================================

async function loadChapterMarkdown(chapter) {

    const contentBox = getElement('chapter-content');

    if (!contentBox) return;

    hideReaderInlineAds();

    if (!chapter.file) {

        showReaderMessage('စာသား မရှိပါ။');

        return;

    }

    contentBox.style.display = 'block';
    contentBox.textContent = 'စာစဉ်ကို ရယူနေသည်...';

    let filePath = chapter.file;

    // Markdown File Path ပြင်ဆင်ခြင်း

    if (!/^https?:\/\//i.test(filePath)) {

        if (
            !filePath.startsWith('./') &&
            !filePath.startsWith('content/')
        ) {

            filePath = './content/' + filePath;

        } else if (filePath.startsWith('content/')) {

            filePath = './' + filePath;

        }

    }

    try {

        const separator = filePath.includes('?') ? '&' : '?';

        const mdRes = await fetch(
            filePath + separator + 't=' + Date.now(),
            { cache: 'no-store' }
        );

        if (!mdRes.ok) {
            throw new Error('Markdown file could not be loaded.');
        }

        const mdText = await mdRes.text();

        // Frontmatter ဖယ်ရှားခြင်း

        const cleanText = mdText.replace(
            /^---\s*\r?\n[\s\S]*?\r?\n---\s*(?:\r?\n|$)/,
            ''
        );

        // Inline Ad များကို ပြင်ဆင်မည်။

        const adSections = prepareReaderInlineAds();

        const textBlocks = cleanText
            .split(/\r?\n/)
            .filter(block => block.trim() !== '');

        if (textBlocks.length === 0) {

            contentBox.textContent = 'စာသား မရှိပါ။';

            hideReaderInlineAds();

            return;

        }

        // စာသားအရှည် စုစုပေါင်းတွက်မည်။

        const totalTextLength = textBlocks.reduce(
            (total, block) => total + block.trim().length,
            0
        );

        // Chapter Content ပြန်တည်ဆောက်မည်။

        contentBox.innerHTML = '';

        const paragraphElements = [];

        textBlocks.forEach(block => {

            const p = document.createElement('p');

            p.textContent = block.trim();

            contentBox.appendChild(p);

            paragraphElements.push(p);

        });

        // Font Size

        contentBox.style.fontSize = `${currentFontSize}px`;

        // Inline Ads ထည့်မည်။

        insertReaderInlineAds(
            contentBox,
            paragraphElements,
            totalTextLength,
            adSections
        );

        // Premium Lock Panel ကို ဖျောက်မည်။

        document.querySelectorAll(
            '.chapter-lock-section, #chapter-lock-section, #premium-lock-panel'
        ).forEach(panel => {
            panel.style.display = 'none';
        });

        console.log('Reader Content Loaded:', {
            totalTextLength: totalTextLength,
            totalTextBlocks: textBlocks.length,
            theme: currentReaderTheme,
            ads: READER_INLINE_ADS.map(ad => ({
                id: ad.id,
                displayed:
                    adSections[ad.id]?.style.display !== 'none'
            }))
        });

    } catch (error) {

        console.error('Markdown loading error:', error);

        hideReaderInlineAds();

        showReaderMessage(
            'စာသားဖိုင် (Markdown File) ကို ဖတ်၍ မရပါ။ လမ်းကြောင်း မှန်မမှန် စစ်ဆေးပါ။'
        );

    }

}


// ==================================================
// PREMIUM CHAPTER UNLOCK
// ==================================================

async function requestChapterUnlock() {

    if (!currentChapterData || !currentNovelData) {
        return;
    }

    if (isUnlockingChapter) {
        return;
    }

    const token = getReaderToken();

    if (!token) {

        alert('Chapter Unlock လုပ်ရန် အကောင့်ဝင်ထားပါ။');

        return;

    }

    const unlockButton = getElement('reader-unlock-btn');

    isUnlockingChapter = true;

    if (unlockButton) {
        unlockButton.disabled = true;
        unlockButton.textContent = 'Unlock လုပ်နေသည်...';
    }

    setUnlockMessage('Coin Balance နှင့် Chapter ကို စစ်ဆေးနေသည်...');

    try {

        const result = await callReaderApi(
            'unlockChapter',
            {
                token: token,
                novelSlug: currentNovelData.slug,
                chapterNumber: Number(currentChapterData.chapter_number)
            }
        );

        if (!result || result.success !== true) {

            throw new Error(
                result?.message || 'Unlock မအောင်မြင်ပါ။'
            );

        }

        // Unlock အောင်မြင်ပြီးမှ Coin Balance ပြန် Update လုပ်မည်။

        try {

            if (typeof window.loadCurrentUserProfile === 'function') {

                await window.loadCurrentUserProfile();

            } else if (typeof window.loadCoinBalance === 'function') {

                await window.loadCoinBalance();

            }

        } catch (balanceError) {

            console.error(
                'Coin balance refresh error:',
                balanceError
            );

        }

        // Backend အောင်မြင်ပြီးမှ စာသားဖတ်ခွင့်ပေးမည်။

        hidePremiumPanel();

        await loadChapterMarkdown(currentChapterData);

    } catch (error) {

        console.error('Chapter unlock error:', error);

        setUnlockMessage(
            error.message || 'Unlock လုပ်ရာတွင် အမှားဖြစ်နေပါသည်။'
        );

        if (unlockButton) {

            unlockButton.disabled = false;

            unlockButton.innerHTML =
                '<i class="fa-solid fa-unlock"></i> Unlock Chapter';

        }

    } finally {

        isUnlockingChapter = false;

    }

}


// ==================================================
// FONT SIZE CONTROL
// ==================================================

function changeFontSize(delta) {

    currentFontSize += delta;

    if (currentFontSize < 12) {
        currentFontSize = 12;
    }

    if (currentFontSize > 28) {
        currentFontSize = 28;
    }

    const contentBox = getElement('chapter-content');

    if (contentBox) {
        contentBox.style.fontSize = `${currentFontSize}px`;
    }

}


// ==================================================
// PREVIOUS / NEXT CHAPTER
// ==================================================

function setupNavigationButtons(novel, currentChapterNum) {

    const prevBtn = getElement('prev-ch-btn');
    const nextBtn = getElement('next-ch-btn');

    if (!Array.isArray(novel.chapters)) return;

    const chapters = novel.chapters;

    const currentIndex = chapters.findIndex(c =>
        String(c.chapter_number) === String(currentChapterNum)
    );

    // Previous Chapter

    if (prevBtn) {

        if (currentIndex > 0) {

            const prevCh = chapters[currentIndex - 1];

            prevBtn.disabled = false;
            prevBtn.dataset.targetId = prevCh.chapter_number;
            prevBtn.style.opacity = '1';

        } else {

            prevBtn.disabled = true;
            prevBtn.style.opacity = '0.4';

            prevBtn.removeAttribute('data-target-id');

        }

    }

    // Next Chapter

    if (nextBtn) {

        if (
            currentIndex !== -1 &&
            currentIndex < chapters.length - 1
        ) {

            const nextCh = chapters[currentIndex + 1];

            nextBtn.disabled = false;
            nextBtn.dataset.targetId = nextCh.chapter_number;
            nextBtn.style.opacity = '1';

        } else {

            nextBtn.disabled = true;
            nextBtn.style.opacity = '0.4';

            nextBtn.removeAttribute('data-target-id');

        }

    }

}


// ==================================================
// NAVIGATION
// ==================================================

function navigateToChapter(type, event) {

    const btn = type === 'prev'
        ? getElement('prev-ch-btn')
        : getElement('next-ch-btn');

    const targetId = btn ? btn.dataset.targetId : null;

    if (!targetId) return;

    const novelId =
        currentNovelData?.slug ||
        currentNovelData?.id ||
        currentNovelIdParam;

    let targetUrl =
        `reader.html?id=${encodeURIComponent(targetId)}`;

    if (novelId) {

        targetUrl +=
            `&novel_id=${encodeURIComponent(novelId)}`;

    }

    if (typeof triggerInterstitialAd === 'function') {

        triggerInterstitialAd(event, targetUrl);

    } else {

        window.location.href = targetUrl;

    }

}
