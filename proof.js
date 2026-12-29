/* The studies behind the plan, what they found about single exercises, and the ready-made programs that use them.
   Every number here comes from the abstract or full text of the linked study. */
window.Proof = (() => {
  const PAPERS = [
    ['Weekly sets per muscle matter most, with shrinking returns', 'Pelland 2025', '10.1007/s40279-025-02344-w'], ['Ten or more sets per muscle per week is the growth guideline', 'Currier 2026', '10.1249/mss.0000000000003897'],
    ['Beyond about 8 direct sets in one session, extra benefit is hard to detect', 'Remmert 2026', '10.1007/s40279-026-02590-6'], ['Sets that end closer to failure grow slightly more muscle', 'Robinson 2024', '10.1007/s40279-024-02069-2'],
    ['Adding reps works about as well as adding load', 'Plotkin 2022', '10.7717/peerj.14142'], ['Leg presses miss one thigh muscle that leg extensions train, so gym plans use both', 'Kinoshita 2026', '10.1249/MSS.0000000000003957'],
    ['Hinges and leg curls grow different hamstrings, so the plan uses both', 'Morin 2025', '10.1519/JSC.0000000000005159'], ['The bench press misses part of the triceps, so the plan adds extensions', 'Brandão 2020', '10.1519/JSC.0000000000003550'],
    ['Supersets save time and build as much muscle, but pairing the same muscle costs reps', 'Zhang 2025', '10.1007/s40279-025-02176-8'], ['Twelve sets a week grew calves more than six', 'Kassiano 2024', '10.1055/a-2316-7885'],
    ['Drop sets and other special methods did not clearly build more muscle than normal sets', 'Cowley 2026', '10.1007/s40279-026-02428-1'], ['Partial reps in the stretched position grew about as much muscle as full reps', 'Gschneidner 2025', '10.1080/02640414.2025.2567805'],
    ['Resting more than 60 seconds gives a small advantage', 'Singer 2024', '10.3389/fspor.2024.1429789'], ['A planned week off did not improve growth, so none is scheduled', 'Coleman 2024', '10.7717/peerj.16777'],
    ['Protein gains level off near 1.6 g per kg per day', 'Morton 2017', '10.1136/bjsports-2017-097608'], ['A deficit of about 500 kcal a day prevented muscle gain', 'Murphy 2021', '10.1111/sms.14075'],
    ['Resting calories come from sex, age, height and weight', 'Mifflin 1990', '10.1093/ajcn/51.2.241']];

  // What a trial found about an exercise: [exercises, text, study, doi]
  const FOUND = [
    ['ohext dbext', 'Cable extensions with the arm overhead grew the triceps 20% in 12 weeks. With the arm at the side it was 14%.', 'Maeo 2023', '10.1080/17461391.2022.2100279'],
    ['pushdown', 'Extensions with the arm at the side grew the triceps 14% in 12 weeks. Overhead it was 20%, so the plan uses both.', 'Maeo 2023', '10.1080/17461391.2022.2100279'],
    ['bench', 'Bench pressing grew the chest, but did little for the long head of the triceps. That is why the plan adds triceps extensions.', 'Brandão 2020', '10.1519/JSC.0000000000003550'],
    ['incdb', 'In an 8-week trial with beginners, incline pressing grew the upper chest more than flat pressing.', 'Chaves 2020', '10.70252/FDNB1158'],
    ['dbbench dbfly', 'Dumbbell presses and dumbbell flys grew the chest equally over 10 weeks.', 'Dell’Avanzi 2026', '10.1519/JSC.0000000000005739'],
    ['cablat dblat', 'Cable and dumbbell raises grew the side of the shoulder equally, so use the one you like.', 'Larsen 2025', '10.3389/fphys.2025.1611468'],
    ['dbrow', 'One-arm rows grew the arm muscles about half as much as curls did. That is why the plan adds curls.', 'Mannarino 2021', '10.1519/JSC.0000000000003234'],
    ['inccurl cabcurl dbcurl', 'Curls with the arm behind the body or at the side grew the arm equally, so use the curl you like.', 'Larsen 2026', '10.3389/fphys.2026.1750722'],
    ['squat', 'Squats grew the glutes about as much as hip thrusts, and the thighs more.', 'Plotkin 2023', '10.3389/fphys.2023.1279170'],
    ['thrust', 'Hip thrusts grew the glutes about as much as squats, with less growth in the thighs.', 'Plotkin 2023', '10.3389/fphys.2023.1279170'],
    ['legpress', 'Leg presses grew the thighs about as much as leg extensions, and the glutes by 15% in 12 weeks.', 'Kinoshita 2026', '10.1249/MSS.0000000000003957'],
    ['legext', 'Leg extensions grew the rectus femoris, at the front of the thigh, by 13%. Leg presses grew it by 1%.', 'Kinoshita 2026', '10.1249/MSS.0000000000003957'],
    ['rdl dbrdl', 'Stiff-leg deadlifts and Nordic curls each grew a different hamstring muscle. That is why the plan mixes hinges and curls.', 'Morin 2025', '10.1519/JSC.0000000000005159'],
    ['legcurl', 'Seated leg curls grew the hamstrings 14% in 12 weeks. Lying leg curls grew them 9%.', 'Maeo 2021', '10.1249/MSS.0000000000002523'],
    ['calfm', 'Standing calf raises grew the calf 5.6% in 12 weeks. Seated ones grew it 2.1%.', 'Kinoshita 2023', '10.3389/fphys.2023.1272106']];
  const BY = {}; for (const [ids, t, a, d] of FOUND) for (const id of ids.split(' ')) BY[id] = [t, a, d];

  // Ready-made programs. engine.js fills them for the person's equipment, level and time.
  const READY = [
    { id: 'full', name: 'Full body', days: 3, wd: [0, 2, 4], why: 'Full-body days and split days built the same muscle when the weekly sets were equal.', by: ['Ramos-Campo 2024', '10.1519/jsc.0000000000004774'] },
    { id: 'ul', name: 'Upper and lower', days: 4, wd: [0, 1, 3, 4], split: ['Upper', 'Lower', 'Upper', 'Lower'], why: 'Beyond about 8 direct sets for a muscle in one session, extra benefit is hard to detect. This spreads them over two days.', by: ['Remmert 2026', '10.1007/s40279-026-02590-6'] },
    { id: 'ppl2', name: 'Push, pull, legs twice', days: 6, wd: [0, 1, 2, 3, 4, 5], split: ['Push', 'Pull', 'Legs', 'Push', 'Pull', 'Legs'], why: 'More days do not clearly build more muscle by themselves. They make room for more sets in shorter sessions.', by: ['Pelland 2025', '10.1007/s40279-025-02344-w'] },
    { id: 'short', name: 'Short on time', days: 3, wd: [0, 2, 4], min: 35, cur: 4, why: 'One hard set per exercise, twice a week, still built muscle in people who already trained.', by: ['Hermann 2025', '10.1249/MSS.0000000000003728'] },
    { id: 'glutes', name: 'Glutes and legs', days: 4, wd: [0, 1, 3, 4], split: ['Lower', 'Upper', 'Lower', 'Full body'], prio: ['glutes', 'hams'], why: 'Across 12 studies, squats, hip thrusts and other hip exercises all grew the glutes, alone or together.', by: ['Krause Neto 2025', '10.3389/fphys.2025.1542334'] },
    { id: 'arms', name: 'Arms and shoulders', days: 4, wd: [0, 1, 3, 4], split: ['Upper', 'Lower', 'Upper', 'Full body'], prio: ['biceps', 'triceps', 'shoulders'], why: 'Curls grew the arm muscles about twice as much as rows, so this program adds direct arm work.', by: ['Mannarino 2021', '10.1519/JSC.0000000000003234'] }];
  return { PAPERS, READY, of: id => BY[id] || null };
})();
