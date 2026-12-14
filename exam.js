import { quizzes, figs } from './data.js';
import { examFigs } from './examfigs.js';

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
