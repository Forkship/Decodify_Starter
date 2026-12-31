import fs from 'node:fs/promises';
// Keep the authoring dictionary aligned with the identity-correct runtime copy.
const file = 'scripts/apply-part-two-copy.mjs';
let text = await fs.readFile(file, 'utf8');
text = text.replace(/(?<!Skeleton )Tanisha(?=: Go| waves| calls)/g, 'Skeleton Tanisha');
text = text.replace(/(?<!স্কেলেটন )তানিশা(?=: তোরা|র ইশারা|র ডাক)/g, 'স্কেলেটন তানিশা');
await fs.writeFile(file, text);
