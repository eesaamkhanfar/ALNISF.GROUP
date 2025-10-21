// Convert Amiri TTF font to base64 for jsPDF
const fs = require('fs');
const path = require('path');

const fontPath = path.join(__dirname, 'Amiri-Regular.ttf');
const outputPath = path.join(__dirname, 'Amiri-Regular.js');

// Read the font file
const fontData = fs.readFileSync(fontPath);
const base64Font = fontData.toString('base64');

// Create the JavaScript module
const jsContent = `// Amiri Regular font for jsPDF - Base64 encoded
// Source: Google Fonts (https://github.com/google/fonts/tree/main/ofl/amiri)
// License: Open Font License

export const AmiriRegularBase64 = '${base64Font}';
`;

// Write the output file
fs.writeFileSync(outputPath, jsContent);

console.log('✓ Font converted successfully!');
console.log(`✓ Output: ${outputPath}`);
console.log(`✓ Base64 length: ${base64Font.length} characters`);
