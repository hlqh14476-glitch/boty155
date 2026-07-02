import fs from 'fs';
import path from 'path';

export let eliteNumbers = [
  '149495413215332',
  '151531479420987',
  '107396412272846',
  '77400226447522',
  '121226156630062',
  '9647865977814'
];

export const extractPureNumber = (jid) => {
  return jid.toString().replace(/[@:].*/g, '');
};

export const isElite = (number) => {
  if (!number) return false;
  const pureNumber = extractPureNumber(number);
  const isMatch = eliteNumbers.includes(pureNumber);
  console.log(`⚔️ [KIRITO-ELITE] التحقق: ${pureNumber} -> ${isMatch ? 'مُصرح' : 'غير مُصرح'}`);
  return isMatch;
};

export const updateEliteNumbers = () => {
  const elitePath = path.join(process.cwd(), 'haykala', 'elite.js');
  const numbersStr = eliteNumbers.map(num => `'${num}'`).join(',\n  ');
  
  // إعادة بناء الملف مع الحفاظ على الدوال
  const newContent = `import fs from 'fs';
import path from 'path';

export let eliteNumbers = [
  ${numbersStr}
];

export const extractPureNumber = (jid) => {
  return jid.toString().replace(/[@:].*/g, '');
};

export const isElite = (number) => {
  if (!number) return false;
  const pureNumber = extractPureNumber(number);
  const isMatch = eliteNumbers.includes(pureNumber);
  console.log(\`⚔️ [KIRITO-ELITE] التحقق: \${pureNumber} -> \${isMatch ? 'مُصرح' : 'غير مُصرح'}\`);
  return isMatch;
};

export const updateEliteNumbers = ${updateEliteNumbers.toString()};

export const addEliteNumber = ${addEliteNumber.toString()};

export const removeEliteNumber = ${removeEliteNumber.toString()};
`;

  fs.writeFileSync(elitePath, newContent);
  console.log('✅ [KIRITO] تم تحديث بيانات النخبة في القاعدة.');
};

export const addEliteNumber = (number) => {
  if (!eliteNumbers.includes(number)) {
    eliteNumbers.push(number);
    updateEliteNumbers();
  }
};

export const removeEliteNumber = (number) => {
  const index = eliteNumbers.indexOf(number);
  if (index > -1) {
    eliteNumbers.splice(index, 1);
    updateEliteNumbers();
  }
};
