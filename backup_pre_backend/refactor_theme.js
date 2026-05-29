const fs = require('fs');

const indexHtmlPath = 'c:/Users/matrixslims/Desktop/NovaFlow/novaflow/index.html';
const indexCssPath = 'c:/Users/matrixslims/Desktop/NovaFlow/novaflow/index.css';

const htmlContent = fs.readFileSync(indexHtmlPath, 'utf8');

// Extract colors object
const colorMatch = htmlContent.match(/"colors":\s*({[^}]+})/);
if (!colorMatch) throw new Error("Colors not found");

const colorsObjStr = colorMatch[1];
const colors = JSON.parse(colorsObjStr);

let darkVars = '';
let lightVars = '';
let newTailwindColors = {};

// Basic heuristic for light mode colors from MD3 dark mode
for (const [key, value] of Object.entries(colors)) {
    darkVars += `  --color-${key}: ${value};\n`;
    newTailwindColors[key] = `var(--color-${key})`;
    
    // Light mode heuristic
    let lightValue = value;
    if (key.includes('surface-container')) {
        lightValue = '#f1f5f9';
    } else if (key === 'surface' || key === 'background') {
        lightValue = '#f8fafc';
    } else if (key === 'on-surface' || key === 'on-background') {
        lightValue = '#0f172a';
    } else if (key === 'on-surface-variant') {
        lightValue = '#475569';
    } else if (key === 'outline') {
        lightValue = '#94a3b8';
    } else if (key === 'outline-variant') {
        lightValue = '#e2e8f0';
    } else if (key === 'primary') {
        lightValue = '#4f46e5';
    } else if (key === 'on-primary') {
        lightValue = '#ffffff';
    } else if (key === 'primary-container') {
        lightValue = '#e0e7ff';
    } else if (key === 'on-primary-container') {
        lightValue = '#312e81';
    }
    lightVars += `  --color-${key}: ${lightValue};\n`;
}

// Append to CSS
let cssContent = fs.readFileSync(indexCssPath, 'utf8');
const cssAddition = `
:root {
${lightVars}
}
.dark {
${darkVars}
}
`;
fs.writeFileSync(indexCssPath, cssContent + cssAddition);

// Update HTML
const newColorsStr = JSON.stringify(newTailwindColors, null, 24);
const newHtmlContent = htmlContent.replace(/"colors":\s*{[^}]+}/, `"colors": ${newColorsStr}`);
fs.writeFileSync(indexHtmlPath, newHtmlContent);

console.log("Refactored successfully.");
