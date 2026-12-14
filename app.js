import { papers, quizzes, figs } from './data.js';

const subjects = [
    { value: 'all', label: 'كل المواد' },
    { value: 'math', label: 'رياضة' },
    { value: 'english', label: 'إنجليزي' },
    { value: 'arabic', label: 'عربي' },
    { value: 'chemistry', label: 'كيميا' },
    { value: 'physics', label: 'فيزيا' },
];
const years = [
    { value: 'all', label: 'كل السنين' },
    { value: '2026', label: '2026' },
    { value: '2025', label: '2025' },
    { value: '2024', label: '2024' },
    { value: '2023', label: '2023' },
];
const sections = [
    { key: 'pure', title: 'الرياضيات البحتة', subject: 'math', track: 'pure' },
    { key: 'applied', title: 'الرياضيات التطبيقية', subject: 'math', track: 'applied' },
    { key: 'english', title: 'اللغة الإنجليزية', subject: 'english' },
    { key: 'arabic', title: 'اللغة العربية', subject: 'arabic' },
    { key: 'chemistry', title: 'الكيمياء', subject: 'chemistry' },
    { key: 'physics', title: 'الفيزياء', subject: 'physics' },
];

const state = { subject: 'all', year: 'all', quiz: null, i: 0, picked: null, score: 0, done: false };
let installPrompt = null;
const app = document.getElementById('app');

const quizFor = (subject, year) => quizzes.find((q) => q.subject === subject && q.year === year);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function header(title, fact, intro) {
    return `<header class="hdr"><h1>${esc(title)}</h1><p class="fact">${esc(fact)}</p><p class="intro">${esc(intro)}</p></header>`;
}

function card(paper) {
    const answer = paper.officialOnly ? 'أسئلة رسمية، من غير حل'
        : paper.answerHref ? 'مع الحل في ملف منفصل' : 'الامتحان والحل في نفس الملف';
    const quiz = quizFor(paper.subject, paper.year);
    return `<article class="exm-card">
        <p class="exm-year">${esc(paper.year)}</p>
        <h3 class="exm-name">${esc(paper.name)}</h3>
        <p class="exm-meta">${esc(paper.pages)} صفحة، ${esc(paper.size)}</p>
        <p class="exm-answer">${answer}</p>
        <div class="exm-actions">
            <a class="btn compact" href="${esc(paper.href)}" target="_blank" rel="noopener">افتح الورقة</a>
            ${paper.answerHref ? `<a class="btn compact secondary" href="${esc(paper.answerHref)}" target="_blank" rel="noopener">نموذج الإجابة</a>` : ''}
            ${quiz ? `<button class="btn compact secondary" data-quiz="${esc(quiz.id)}">تدرّب سؤال بسؤال</button>` : ''}
        </div>
    </article>`;
}

function renderList() {
    const shown = papers.filter((p) => (state.subject === 'all' || p.subject === state.subject)
        && (state.year === 'all' || p.year === state.year));
    const chips = (opts, key) => opts.map((o) =>
        `<button class="chip" aria-pressed="${state[key] === o.value}" data-filter="${key}" data-value="${o.value}">${o.label}</button>`).join('');
    app.innerHTML = `<div class="wrap">
        ${header('امتحانات الثانوية العامة لكل السنين', `${papers.length} ورقة من 2023 لـ 2026`,
            'امتحانات الثانوية العامة، مرتبة بالمادة والسنة. دوس على أي ورقة تفتح في المتصفح على طول، من غير تحميل ولا تسجيل.')}
        <section class="grp">
            <h2>طريقة الاستخدام</h2>
            <div class="callout"><h3>قبل ما تبدأ</h3><p>اختار المادة والسنة، افتح ورقة الأسئلة، حلها بقلمك في وقت الامتحان، وبعدين افتح الحل وقارن. الورقة اللي مكتوب عليها «أسئلة رسمية» هي نسخة الوزارة بالأسئلة بس.</p></div>
            <div class="callout install" id="install-box" hidden><h3>ثبّت التطبيق</h3><p>خليه على الشاشة الرئيسية وافتحه من غير إنترنت.</p><p style="margin-top:8px"><button class="btn compact" id="install-btn">ثبّت التطبيق</button></p></div>
            <div class="chips">${chips(subjects, 'subject')}</div>
            <div class="chips">${chips(years, 'year')}</div>
        </section>
        ${sections.map((s) => {
            const items = shown.filter((p) => p.subject === s.subject && p.track === s.track);
            if (!items.length) return '';
            return `<section class="grp"><h2>${s.title}</h2><div class="exm-grid">${items.map(card).join('')}</div></section>`;
        }).join('')}
        <p class="closing">اتأكدت من كل رابط يوم 9 ديسمبر 2026. لسه بجمع رياضة 2022 وإنجليزي 2022 وإنجليزي 2023 (مفيش نسخة نضيفة منهم لحد دلوقتي)، وكل حاجة بتنزل على نفس اللينك.</p>
    </div>`;
    document.getElementById('install-box').hidden = !installPrompt;
    const ib = document.getElementById('install-btn');
    if (ib) ib.onclick = async () => { installPrompt.prompt(); installPrompt = null; document.getElementById('install-box').hidden = true; };
}

function renderQuiz() {
    const quiz = quizzes.find((q) => q.id === state.quiz);
    const total = quiz.questions.length;
    if (state.done) {
        app.innerHTML = `<div class="wrap">
            ${header(`نتيجة ${quiz.title}`, `${state.score} من ${total}`,
                state.score === total ? 'كاملين، ما شاء الله. جرّب ورقة تانية.' : 'شوف الأسئلة اللي غلطت فيها وراجعها من الورقة.')}
            <section class="grp"><h2>النتيجة</h2><div class="qz-actions">
                <button class="btn" id="again">أعد التدريب</button>
                <button class="btn secondary" id="back">رجوع للامتحانات</button>
            </div></section></div>`;
        document.getElementById('again').onclick = () => { state.i = 0; state.picked = null; state.score = 0; state.done = false; renderQuiz(); };
        document.getElementById('back').onclick = exitQuiz;
        return;
    }
    const q = quiz.questions[state.i];
    app.innerHTML = `<div class="wrap">
        ${header(quiz.title, `سؤال ${state.i + 1} من ${total} · ${state.score} صح`, quiz.note)}
        <section class="grp"><h2>السؤال</h2>
            <div class="qz-card">
                <p class="qz-q">${esc(q.text)}</p>
                ${q.img ? `<img class="qz-fig" src="${figs[q.img]}" alt="" />` : ''}
                <div class="qz-opts">
                    ${q.options.map((opt, idx) => {
                        const st = state.picked === null ? '' : idx === q.answer ? ' is-right' : idx === state.picked ? ' is-wrong' : ' is-dim';
                        return `<button class="qz-opt${st}" data-opt="${idx}" ${state.picked !== null ? 'disabled' : ''}>
                            <span class="qz-letter">${['أ', 'ب', 'ج', 'د'][idx]}</span><span>${esc(opt)}</span></button>`;
                    }).join('')}
                </div>
                ${state.picked !== null ? `<div class="qz-feedback ${state.picked === q.answer ? 'ok' : 'no'}">
                    <p class="qz-verdict">${state.picked === q.answer ? 'صح' : `غلط، الصح: ${esc(q.options[q.answer])}`}</p>
                    <p class="qz-why">${esc(q.why)}</p></div>` : ''}
                <div class="qz-actions">
                    ${state.picked !== null ? `<button class="btn" id="next">${state.i + 1 >= total ? 'شوف النتيجة' : 'السؤال اللي بعده'}</button>` : ''}
                    <button class="btn secondary" id="exit">خروج</button>
                </div>
            </div>
        </section></div>`;
    app.querySelectorAll('[data-opt]').forEach((b) => {
        b.onclick = () => {
            if (state.picked !== null) return;
            const idx = Number(b.dataset.opt);
            state.picked = idx;
            if (idx === q.answer) state.score += 1;
            renderQuiz();
        };
    });
    const nb = document.getElementById('next');
    if (nb) nb.onclick = () => {
        if (state.i + 1 >= total) { state.done = true; } else { state.i += 1; state.picked = null; }
        renderQuiz();
    };
    document.getElementById('exit').onclick = exitQuiz;
    window.scrollTo(0, 0);
}

function exitQuiz() { state.quiz = null; state.done = false; state.i = 0; state.picked = null; state.score = 0; renderList(); }

app.addEventListener('click', (e) => {
    const f = e.target.closest('[data-filter]');
    if (f) { state[f.dataset.filter] = f.dataset.value; renderList(); return; }
    const qb = e.target.closest('[data-quiz]');
    if (qb) { state.quiz = qb.dataset.quiz; state.i = 0; state.picked = null; state.score = 0; state.done = false; renderQuiz(); }
});

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    installPrompt = e;
    const box = document.getElementById('install-box');
    if (box) box.hidden = false;
});

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}

renderList();
