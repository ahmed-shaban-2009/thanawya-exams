import { quizzes, figs } from './data.js';
import { examFigs } from './examfigs.js';
import { chem2025 } from './chem2025.js';
import { chem2024 } from './chem2024.js';

// الامتحان الكامل: كل أسئلة ورقة الكيمياء ٢٠٢٦ بترتيبها، من غير ما نسيب حاجة بره.
const chem = quizzes.find((q) => q.id === 'chem-2026');
const byN = Object.fromEntries(chem.questions.map((q) => [q.n, q]));

const essay = {
    30: {
        n: 30,
        kind: 'essay',
        text: 'عند طلاء معلقة بطبقة من فلز (X) تم توصيل الخلايا كما بالشكل، وأجب عن الأسئلة الأربعة اللي في الورقة (معادلة التفاعل عند القطب A، وعند القطب B، ومعادلة تفاعل كاثود الخلية الإلكتروليتية، وما يحدث للكلية لو وصلنا القطب A بالقطب B).',
        img: examFigs.exam30,
    },
    39: {
        n: 39,
        kind: 'essay',
        text: 'ادرس المخطط التالي (n = 3) وأجب عن الأسئلة الأربعة: اسم العملية (2)، واسم أيزومر المركب (D)، والاسم الأيوباك لناتج إضافة HBr إلى المركب (A)، وتفسير أعلى درجة غليان (D) عن (C).',
        img: examFigs.exam39,
    },
};

const q44 = {
    n: 44,
    text: 'أُجريت العمليات التالية على المركب (A) لتحويله إلى المركب (B) في الظروف المناسبة لكل عملية (تحلل قلوي - اختزال - تفاعل فريدل كرافت - أكسدة). أي الاختيارات التالية يعبر عن المركبين (A)، (B)؟',
    img: examFigs.exam44,
    options: ['أ', 'ب', 'ج', 'د'],
    answer: 3,
    why: 'الإجابة (د) حسب مفتاح الوزارة. التحلل الحمضي للاستر C6H5CH2OOCC6H5 بيدي حمض بنزويك وكحول بنزيلي، فقارن الرسومات في الصورة بالورقة الأصلية.',
};

const items = [];
for (let n = 1; n <= 46; n += 1) {
    if (essay[n]) items.push(essay[n]);
    else if (n === 44) items.push(q44);
    else if (byN[n]) {
        const q = byN[n];
        items.push(q.img ? { ...q, img: figs[q.img] } : q);
    }
}

export const exams = [
    {
        id: 'chem-2026-exam',
        title: 'الكيمياء ٢٠٢٦ — الامتحان الكامل',
        subject: 'chemistry',
        year: '2026',
        note: 'ورقة الوزارة كاملة بترتيبها: ٤٦ سؤالًا. حُلّ على الورق ثم اختار الإجابة، وفي الآخر درجة ومكان الغلط. السؤالان ٣٠ و٣٩ مقاليان ومش داخلين في الدرجة.',
        items,
    },
];

export const scoredCount = (exam) => exam.items.filter((i) => i.kind !== 'essay').length;

const phy = quizzes.find((q) => q.id === 'phy-2026');
const phyByN = Object.fromEntries(phy.questions.map((q) => [q.n, q]));
const LETTER = ['أ', 'ب', 'ج', 'د'];
const phyPic = { 17: 3, 20: 3, 27: 3, 38: 3, 41: 1, 43: 0 };
const phyNoKey = {
    24: 'الاختيارات في السؤال ده رسومات، ومفتاح الوزارة سايب له شرطة من غير إجابة، فمش داخل في الدرجة. حلّه على الورق.',
    32: 'سؤال مقالي بجزأين (أ) و(ب)، اكتب الحل على الورق، ومش داخل في الدرجة.',
};
const phyItems = [];
for (let n = 1; n <= 46; n += 1) {
    if (phyNoKey[n]) {
        phyItems.push({ n, kind: 'essay', text: phyNoKey[n], img: examFigs['phy' + n] });
    } else if (phyPic[n] !== undefined) {
        phyItems.push({
            n,
            text: 'السؤال زي ما هو في ورقة الوزارة (صورة من الورقة، والاختيارات رسومات).',
            img: examFigs['phy' + n],
            options: LETTER.slice(),
            answer: phyPic[n],
            why: 'الإجابة (' + LETTER[phyPic[n]] + ') حسب مفتاح الوزارة للفيزياء ٢٠٢٦.',
        });
    } else if (phyByN[n]) {
        const q = phyByN[n];
        phyItems.push(q.img ? { ...q, img: figs[q.img] } : q);
    }
}
exams.push({
    id: 'phy-2026-exam',
    title: 'الفيزياء ٢٠٢٦ — الامتحان الكامل',
    subject: 'physics',
    year: '2026',
    note: 'ورقة الوزارة كاملة بترتيبها: ٤٦ سؤالًا. حُلّ على الورق ثم اختار الإجابة، وفي الآخر درجة ومكان الغلط. السؤالان ٢٤ و٣٢ مش داخلين في الدرجة.',
    items: phyItems,
});

exams.push({
    id: 'chem-2025-exam',
    title: 'الكيمياء ٢٠٢٥ — الامتحان الكامل',
    subject: 'chemistry',
    year: '2025',
    note: 'ورقة الوزارة كاملة بترتيبها: ٤٣ سؤالًا. حُلّ على الورق ثم اختار الإجابة، وفي الآخر درجة ومكان الغلط. السؤالان ٧ و٣٧ مقاليان (مخططات) ومش داخلين في الدرجة.',
    items: chem2025,
});
exams.push({
    id: 'chem-2024-exam',
    title: 'الكيمياء ٢٠٢٤ — الامتحان الكامل',
    subject: 'chemistry',
    year: '2024',
    note: 'ورقة الوزارة كاملة بترتيبها: ٤٤ سؤالًا. حُلّ على الورق ثم اختار الإجابة، وفي الآخر درجة ومكان الغلط. السؤالان ٢ و٣٩ مقاليان (مخططات) ومش داخلين في الدرجة.',
    items: chem2024,
});
