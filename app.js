import { papers, quizzes, figs } from './data.js';
import { exams, scoredCount } from './exam.js';

const allQuizzes = [...quizzes];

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

const state = { subject: 'all', year: 'all', quiz: null, i: 0, picked: null, score: 0, done: false,
    exam: null, ei: 0, picks: {}, examDone: false };
let installPrompt = null;
const app = document.getElementById('app');

const quizFor = (subject, year) => quizzes.find((q) => q.subject === subject && q.year === year);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function header(title, fact, intro) {
    return `<header class="hdr"><h1>${esc(title)}</h1><p class="fact">${esc(fact)}</p><p class="intro">${esc(intro)}</p></header>`;
}

function card(paper) {
    const answer = paper.note ? paper.note
        : paper.officialOnly ? 'أسئلة رسمية، من غير حل'
        : paper.answerHref ? 'مع الحل في ملف منفصل' : 'الامتحان والحل في نفس الملف';
    const quiz = quizFor(paper.subject, paper.year);
    const pe = paper.pagesExam ? exams.find((e) => e.id === paper.pagesExam) : null;
    return `<article class="exm-card">
        <p class="exm-year">${esc(paper.year)}</p>
        <h3 class="exm-name">${esc(paper.name)}</h3>
        <p class="exm-meta">${esc(paper.pages)} صفحة، ${esc(paper.size)}</p>
        <p class="exm-answer">${answer}</p>
        <div class="exm-actions">
            ${pe ? `<button class="btn compact" data-exam="${esc(pe.id)}">شوفها صفحة صفحة</button>` : ''}
            <a class="btn compact${pe ? ' secondary' : ''}" href="${esc(paper.href)}" target="_blank" rel="noopener">${pe ? 'الملف الأصلي' : 'افتح الورقة'}</a>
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
        ${header('امتحانات الثانوية العامة لكل السنين', `${papers.length} ورقة في المكتبة · ${exams.length} ورقة تفتح جوه التطبيق، من 2023 لـ 2026`,
            'امتحانات الثانوية العامة، مرتبة بالمادة والسنة. الورق اللي تفتح جوه التطبيق بتتقلّب صفحة صفحة من غير تحميل، والباقي بيفتح ملفه في المتصفح على طول.')}
        <section class="grp">
            <h2>طريقة الاستخدام</h2>
            <div class="callout"><h3>قبل ما تبدأ</h3><p>اختار المادة والسنة، افتح ورقة الأسئلة، حلها بقلمك في وقت الامتحان، وبعدين افتح الحل وقارن. الورقة اللي مكتوب عليها «أسئلة رسمية» هي نسخة الوزارة بالأسئلة بس.</p></div>
            <div class="callout install" id="install-box" hidden><h3>ثبّت التطبيق</h3><p>خليه على الشاشة الرئيسية وافتحه من غير إنترنت.</p><p style="margin-top:8px"><button class="btn compact" id="install-btn">ثبّت التطبيق</button></p></div>
            <div class="chips">${chips(subjects, 'subject')}</div>
            <div class="chips">${chips(years, 'year')}</div>
        </section>
        <section class="grp">
            <h2>امتحان زي الوزارة</h2>
            <p class="intro" style="margin:0 0 10px">الورقة كاملة بترتيبها. حُلّ كل سؤال على الورق الأول، وبعدين اختار إجابتك على طول، وفي آخر الامتحان هتلاقي درجتك والأسئلة اللي وقعت فيها.</p>
            <div class="exm-grid">${exams.map((e) => `
                <article class="exm-card own">
                    <p class="exm-year">${e.kind === 'pages' ? `ورقة كاملة · ${e.pages.length} صفحة` : `امتحان كامل · ${e.items.length} سؤال`}</p>
                    <h3 class="exm-name">${esc(e.title)}</h3>
                    <p class="exm-meta">${esc(e.note)}</p>
                    <div class="exm-actions"><button class="btn compact" data-exam="${esc(e.id)}">${e.kind === 'pages' ? 'افتح الورقة صفحة صفحة' : 'ابدأ الامتحان'}</button></div>
                </article>`).join('')}</div>
        </section>
        ${sections.map((s) => {
            const items = shown.filter((p) => p.subject === s.subject && p.track === s.track);
            if (!items.length) return '';
            return `<section class="grp"><h2>${s.title}</h2><div class="exm-grid">${items.map(card).join('')}</div></section>`;
        }).join('')}
        <p class="closing">اتأكدت من كل ورقة وصفحة يوم 15 ديسمبر 2026. لسه بجمع رياضة 2022 وإنجليزي 2022 وإنجليزي 2023 (مفيش نسخة نضيفة منهم لحد دلوقتي)، وكل حاجة بتنزل على نفس اللينك.</p>
    </div>`;
    document.getElementById('install-box').hidden = !installPrompt;
    const ib = document.getElementById('install-btn');
    if (ib) ib.onclick = async () => { installPrompt.prompt(); installPrompt = null; document.getElementById('install-box').hidden = true; };
}

function renderQuiz() {
    const quiz = allQuizzes.find((q) => q.id === state.quiz);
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

function startExam(id) {
    state.exam = id; state.ei = 0; state.picks = {}; state.examDone = false;
    renderExam();
}

function examStats(exam) {
    const scored = exam.items.filter((i) => i.kind !== 'essay');
    const right = scored.filter((i) => state.picks[i.n] === i.answer).length;
    return { scored, right, total: scored.length };
}

function renderPages(exam) {
    const total = exam.pages.length;
    if (state.examDone) {
        app.innerHTML = `<div class="wrap">
            ${header('خلصت ' + exam.title, `${total} صفحة`, exam.note)}
            <section class="grp"><div class="callout"><h3>مفيش تصحيح تلقائي</h3>
            <p>الورقة دي بالأسئلة بس، ومن غير مفتاح إجابة رسمي، فمفيش درجة هنا. حلّها على الورق وراجعها مع مدرسك.</p></div>
            <div class="qz-actions" style="margin-top:14px">
                <button class="btn" id="exam-again">ابدأ من الأول</button>
                <button class="btn secondary" id="exam-back">رجوع للامتحانات</button>
            </div></section></div>`;
        document.getElementById('exam-again').onclick = () => startExam(exam.id);
        document.getElementById('exam-back').onclick = () => { state.exam = null; state.examDone = false; renderList(); };
        window.scrollTo(0, 0);
        return;
    }
    app.innerHTML = `<div class="wrap">
        ${header(exam.title, `صفحة ${state.ei + 1} من ${total}`, exam.note)}
        <img class="page-img" src="${esc(exam.pages[state.ei])}" alt="صفحة ${state.ei + 1} من ${esc(exam.title)}">
        <div class="qz-actions">
            ${state.ei > 0 ? '<button class="btn secondary" id="pg-prev">الصفحة اللي فاتت</button>' : ''}
            <button class="btn" id="pg-next">${state.ei + 1 >= total ? 'خلصت الورقة' : 'الصفحة اللي بعدها'}</button>
            <button class="btn secondary" id="pg-exit">خروج</button>
        </div></div>`;
    const prev = document.getElementById('pg-prev');
    if (prev) prev.onclick = () => { state.ei -= 1; renderExam(); };
    document.getElementById('pg-next').onclick = () => {
        if (state.ei + 1 >= total) { state.examDone = true; } else { state.ei += 1; }
        renderExam();
    };
    document.getElementById('pg-exit').onclick = () => { state.exam = null; state.examDone = false; renderList(); };
    window.scrollTo(0, 0);
}

function renderExam() {
    const exam = exams.find((e) => e.id === state.exam);
    if (exam.kind === 'pages') { renderPages(exam); return; }
    const total = exam.items.length;
    if (state.examDone) {
        const { scored, right } = examStats(exam);
        const wrong = scored.filter((i) => state.picks[i.n] !== i.answer);
        const essayNs = exam.items.filter((i) => i.kind === 'essay').map((i) => i.n);
        app.innerHTML = `<div class="wrap">
            ${header('نتيجة ' + exam.title, `جبت ${right} من ${scored.length}`,
                right === scored.length ? 'كل الإجابات صح، ما شاء الله.' : 'الأجزاء اللي وقعت فيها تحت، خدها لمدرسك وراجعها.')}
            <section class="grp"><h2>الأجزاء اللي وقعت فيها</h2>
                ${wrong.length ? `<div class="wrong-list">${wrong.map((i) => `
                    <div class="wrong-item">
                        <p class="wrong-n">سؤال ${i.n}</p>
                        <p class="wrong-q">${esc(String(i.text).slice(0, 110))}${String(i.text).length > 110 ? '…' : ''}</p>
                        <p class="wrong-a">الصح: ${['أ', 'ب', 'ج', 'د'][i.answer]} — ${esc(i.options[i.answer])}</p>
                    </div>`).join('')}</div>`
                : '<div class="callout"><h3>مفيش ولا غلطة</h3><p>كل الأسئلة الاختيارية صح.</p></div>'}
                ${essayNs.length ? `<div class="callout" style="margin-top:12px"><h3>أسئلة مقالية</h3><p>الأسئلة ${essayNs.join(' و')} مقالية ومش داخلة في الدرجة، راجعها مع مدرسك.</p></div>` : ''}
                <div class="qz-actions" style="margin-top:14px">
                    <button class="btn" id="exam-again">أعد الامتحان</button>
                    <button class="btn secondary" id="exam-back">رجوع للامتحانات</button>
                </div>
            </section></div>`;
        document.getElementById('exam-again').onclick = () => startExam(exam.id);
        document.getElementById('exam-back').onclick = () => { state.exam = null; state.examDone = false; renderList(); };
        window.scrollTo(0, 0);
        return;
    }
    const item = exam.items[state.ei];
    const { right } = examStats(exam);
    const picked = state.picks[item.n];
    const isEssay = item.kind === 'essay';
    app.innerHTML = `<div class="wrap">
        ${header(exam.title, `سؤال ${state.ei + 1} من ${total} · ${right} صح`, exam.note)}
        <section class="grp"><h2>السؤال ${item.n}</h2>
            <div class="qz-card">
                <p class="qz-q">${esc(item.text)}</p>
                ${item.img ? `<img class="qz-fig" src="${item.img}" alt="" />` : ''}
                ${isEssay
                    ? `<div class="callout"><h3>سؤال مقالي</h3><p>اكتب الحل على الورق. السؤال ده مش داخل في الدرجة.</p></div>
                    ${item.model ? `<details class="qz-model"><summary>الإجابة النموذجية من ورقة الوزارة</summary><p>${esc(item.model)}</p></details>` : ''}`
                    : `<div class="qz-opts">${item.options.map((opt, idx) => {
                        const st = picked === undefined ? '' : idx === item.answer ? ' is-right' : idx === picked ? ' is-wrong' : ' is-dim';
                        return `<button class="qz-opt${st}" data-eopt="${idx}" ${picked !== undefined ? 'disabled' : ''}>
                            <span class="qz-letter">${['أ', 'ب', 'ج', 'د'][idx]}</span><span>${esc(opt)}</span></button>`;
                    }).join('')}</div>`}
                ${!isEssay && picked !== undefined ? `<div class="qz-feedback ${picked === item.answer ? 'ok' : 'no'}">
                    <p class="qz-verdict">${picked === item.answer ? 'صح' : `غلط، الصح: ${esc(item.options[item.answer])}`}</p>
                    <p class="qz-why">${esc(item.why)}</p></div>` : ''}
                <div class="qz-actions">
                    ${isEssay || picked !== undefined ? `<button class="btn" id="exam-next">${state.ei + 1 >= total ? 'شوف النتيجة' : 'السؤال اللي بعده'}</button>` : ''}
                    <button class="btn secondary" id="exam-exit">خروج</button>
                </div>
            </div>
        </section></div>`;
    app.querySelectorAll('[data-eopt]').forEach((b) => {
        b.onclick = () => {
            if (state.picks[item.n] !== undefined) return;
            state.picks[item.n] = Number(b.dataset.eopt);
            renderExam();
        };
    });
    const nx = document.getElementById('exam-next');
    if (nx) nx.onclick = () => {
        if (state.ei + 1 >= total) { state.examDone = true; } else { state.ei += 1; }
        renderExam();
    };
    document.getElementById('exam-exit').onclick = () => { state.exam = null; state.examDone = false; renderList(); };
    window.scrollTo(0, 0);
}

function exitQuiz() { state.quiz = null; state.done = false; state.i = 0; state.picked = null; state.score = 0; renderList(); }

app.addEventListener('click', (e) => {
    const f = e.target.closest('[data-filter]');
    if (f) { state[f.dataset.filter] = f.dataset.value; renderList(); return; }
    const eb = e.target.closest('[data-exam]');
    if (eb) { startExam(eb.dataset.exam); return; }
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
