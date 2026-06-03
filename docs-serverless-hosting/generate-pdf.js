/**
 * Script to convert SERVERLESS-HOSTING-GUIDE.md to PDF
 * 
 * This script uses markdown-pdf package to convert the markdown guide to PDF format.
 * 
 * Usage:
 *   npm install markdown-pdf
 *   node generate-pdf.js
 */

const fs = require('fs');
const path = require('path');

// Check if markdown-pdf is installed
try {
  require.resolve('markdown-pdf');
} catch (e) {
  console.error('❌ Error: markdown-pdf package not found');
  console.error('📦 Please install it first:');
  console.error('   npm install markdown-pdf');
  process.exit(1);
}

const markdownpdf = require('markdown-pdf');

const inputFile = path.join(__dirname, 'SERVERLESS-HOSTING-GUIDE.md');
const outputFile = path.join(__dirname, 'SERVERLESS-HOSTING-GUIDE.pdf');

// Check if input file exists
if (!fs.existsSync(inputFile)) {
  console.error('❌ Error: SERVERLESS-HOSTING-GUIDE.md not found');
  process.exit(1);
}

console.log('📄 Converting markdown to PDF...');
console.log(`   Input:  ${inputFile}`);
console.log(`   Output: ${outputFile}`);

// PDF options for better formatting
const options = {
  paperFormat: 'A4',
  paperOrientation: 'portrait',
  paperBorder: '2cm',
  renderDelay: 1000,
  cssPath: path.join(__dirname, 'pdf-styles.css')
};

// Create CSS file for better PDF styling if it doesn't exist
const cssPath = path.join(__dirname, 'pdf-styles.css');
if (!fs.existsSync(cssPath)) {
  const css = `
body {
  font-family: 'Segoe UI', Arial, sans-serif;
  font-size: 11pt;
  line-height: 1.6;
  color: #333;
  max-width: 100%;
}

h1 {
  color: #667eea;
  border-bottom: 3px solid #667eea;
  padding-bottom: 10px;
  margin-top: 30px;
  page-break-before: always;
}

h1:first-of-type {
  page-break-before: avoid;
}

h2 {
  color: #764ba2;
  border-bottom: 2px solid #e0e0e0;
  padding-bottom: 8px;
  margin-top: 25px;
}

h3 {
  color: #555;
  margin-top: 20px;
}

code {
  background-color: #f5f5f5;
  padding: 2px 6px;
  border-radius: 3px;
  font-family: 'Courier New', monospace;
  font-size: 10pt;
}

pre {
  background-color: #f5f5f5;
  padding: 15px;
  border-radius: 5px;
  border-left: 4px solid #667eea;
  overflow-x: auto;
  page-break-inside: avoid;
}

pre code {
  background-color: transparent;
  padding: 0;
}

table {
  border-collapse: collapse;
  width: 100%;
  margin: 20px 0;
  page-break-inside: avoid;
}

th, td {
  border: 1px solid #ddd;
  padding: 10px;
  text-align: left;
}

th {
  background-color: #667eea;
  color: white;
  font-weight: bold;
}

tr:nth-child(even) {
  background-color: #f9f9f9;
}

ul, ol {
  margin: 10px 0;
  padding-left: 30px;
}

li {
  margin: 5px 0;
}

blockquote {
  border-left: 4px solid #667eea;
  padding-left: 15px;
  margin: 15px 0;
  color: #666;
  font-style: italic;
}

a {
  color: #667eea;
  text-decoration: none;
}

hr {
  border: none;
  border-top: 2px solid #e0e0e0;
  margin: 30px 0;
}

.page-break {
  page-break-after: always;
}
`;
  fs.writeFileSync(cssPath, css);
  console.log('✅ Created PDF styling file');
}

// Convert markdown to PDF
markdownpdf(options)
  .from(inputFile)
  .to(outputFile, function () {
    console.log('✅ PDF generated successfully!');
    console.log(`📁 Location: ${outputFile}`);
    console.log('');
    console.log('You can now share this PDF file with your team.');
  });

// Made with Bob
