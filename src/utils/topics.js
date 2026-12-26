import { fold } from './shortcuts.js';

// words that say nothing about what is wrong, folded like the reviews are
const COMMON = new Set(
    fold(`
  and the that this with have has had was were are for not but you your they them from what when which will would can could just very more than then there their its all any out get got use using used one app apps application because after before about into only even also been being does did doing how why who our dont doesnt didnt cant wont isnt im ive really make made still every time please again too much many some other thing things like good bad great worst best want need nothing never always
  bir ve bu da de mi ne icin çok ama gibi daha en var yok ile olan olarak kadar sonra önce her hiç ben sen biz siz onlar bana beni sana size bize sizi bizi şey şu ki ise ya veya hem değil diye artık bile böyle şöyle nasıl neden niye olsun oldu olduğu olduğum olur olmadı aldım aldı aldık alıyor dedi diyor geldi gün saat yeni kullanıyorum oluyor olmuyor olmuş olması olmaz ettim etti ediyor etmiyor yapıyor yapmıyor yaptım yapın zaman uygulama uygulamayı program lütfen gerçekten sadece hala hâlâ tüm bütün kez kere iyi kötü güzel berbat rezalet
  und der die das den dem des ein eine einen einem einer ist sind war waren nicht mit für auf von zu im in an am es ich du er sie wir ihr mich mir mein meine man auch aber oder wenn dann noch nur schon sehr mehr als wie was wird werden kann können hat habe haben hatte bei nach aus um so doch immer wieder alles alle kein keine keinen bitte leider gut schlecht diese dieser dieses
  `)
        .split(/\s+/)
        .filter(Boolean)
);
const MIN_LENGTH = 3;
// shortcut: forms of a word count together when they start with the same 5
// letters, a real stemmer per language if that groups wrongly
const ROOT = 5;
// long ones in every form: uygulama, uygulamadan. Short ones only as they are,
// "her" is not "hermes"
const COMMON_ROOTS = new Set(
    [...COMMON]
        .filter((word) => word.length >= ROOT)
        .map((word) => word.slice(0, ROOT))
);

// The words most reviews share, most first: [{ word, reviews }], named by the
// form used most, the shorter one when equal. ignore: texts whose words don't
// count, like the app's name
export const getTopics = (reviews, ignore = []) => {
    const skip = new Set(
        ignore
            .flatMap((text) => fold(text).match(/[\p{L}\p{N}]+/gu) ?? [])
            .map((word) => word.slice(0, ROOT))
    );
    const topics = new Map();

    for (const review of reviews) {
        // once per review, however often it says it
        const words = new Map();

        for (const word of `${review.title ?? ''} ${review.text}`
            .toLowerCase()
            .normalize('NFC')
            .match(/\p{L}+/gu) ?? []) {
            const plain = fold(word);

            if (
                plain.length >= MIN_LENGTH &&
                !COMMON.has(plain) &&
                !COMMON_ROOTS.has(plain.slice(0, ROOT)) &&
                !skip.has(plain.slice(0, ROOT))
            ) {
                words.set(plain.slice(0, ROOT), word);
            }
        }

        for (const [root, word] of words) {
            const topic = topics.get(root) ?? { forms: {}, reviews: [] };

            topic.forms[word] = (topic.forms[word] ?? 0) + 1;
            topic.reviews.push(review);
            topics.set(root, topic);
        }
    }

    return [...topics.values()]
        .filter((topic) => topic.reviews.length > 1)
        .sort((a, b) => b.reviews.length - a.reviews.length)
        .map(({ forms, reviews: found }) => ({
            word: Object.keys(forms).reduce((best, form) =>
                (forms[form] - forms[best] || best.length - form.length) > 0
                    ? form
                    : best
            ),
            reviews: found,
        }));
};
