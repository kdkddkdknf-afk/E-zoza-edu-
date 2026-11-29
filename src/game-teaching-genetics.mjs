const genotypes = ['AA', 'Aa', 'aa'];
const genotypeOptions = genotypes.map((value) => ({ id: value, label: value }));
const completeOptions = [0, 1, 2, 3, 4].map((count) => ({ id: String(count), label: `${count} : ${4 - count}` }));
const intermediateOptions = [[4, 0, 0], [2, 2, 0], [1, 2, 1], [0, 4, 0], [0, 2, 2], [0, 0, 4]]
  .map((counts) => ({ id: counts.join(':'), label: counts.join(' : ') }));

// Select flower color models for virtual, one-locus Punnett-square exercises.
const flowerModels = [
  { label: 'Itog‘iz gulining rangi', dominant: 'qizil', intermediate: 'pushti', recessive: 'oq' },
  { label: 'Namozshomgul rangining o‘quv modeli', dominant: 'to‘q pushti', intermediate: 'och pushti', recessive: 'oq' },
];
const parentPairs = [['AA', 'aa'], ['Aa', 'Aa'], ['AA', 'Aa'], ['Aa', 'aa'], ['AA', 'AA'], ['aa', 'aa']];

export function adjustGeneticsLevel(stage, position) {
  if (position <= 25) return stage;
  const step = position - 26;
  const pairCount = position <= 40 ? 4 : parentPairs.length;
  const model = flowerModels[Math.floor(step / pairCount) % flowerModels.length];
  const [first, second] = parentPairs[step % pairCount];
  const traitSummary = [...new Set(stage.entries.map(({ label }) => label.toLocaleLowerCase('uz')))];
  return {
    ...stage,
    intro: `Dastlabki jadvallarda ${traitSummary.join(' va ')} bo‘yicha natijalarni hisoblang. Keyin gul rangining chala dominantlik modelini yeching.`,
    rules: 'Har katakka qator va ustundan bittadan allel oling. To‘liq dominantlikda AA va Aa kataklarini bir guruhda sanang. Chala dominantlikda AA, Aa va aa kataklarini alohida sanang. Aa oraliq rangni bildiradi.',
    entries: [...stage.entries, { ...model, first, second }],
  };
}

export function geneticsTeachingRounds(entries) {
  return entries.flatMap(({ label, dominant, intermediate, recessive, first, second }, group) => {
    const rows = [...first];
    const columns = [...second];
    const grid = rows.flatMap((left) => columns.map((right) => [left, right].sort().join('')));
    const counts = genotypes.map((type) => grid.filter((value) => value === type).length);
    const common = { group, first: rows, second: columns, label, dominant, recessive, ...(intermediate ? { intermediate } : {}) };
    const ratioPrompt = intermediate
      ? `Fenotip nisbatini quyidagi tartibda belgilang — ${dominant}, ${intermediate}, ${recessive}.`
      : 'To‘rtta katak bo‘yicha dominant va retsessiv belgilarning nisbatini belgilang.';
    return [
      ...grid.map((answer, cellIndex) => ({ ...common, cellIndex, prompt: 'Ajratilgan katakka avlod genotipini qo‘ying.', options: genotypeOptions, answer })),
      { ...common, cellIndex: -1, prompt: ratioPrompt, options: intermediate ? intermediateOptions : completeOptions,
        answer: intermediate ? counts.join(':') : String(counts[0] + counts[1]) },
    ];
  });
}
