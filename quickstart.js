#!/usr/bin/env node
/**
 * NCSV Parser - Quick Start Guide
 * Get started with NCSV in 2 minutes!
 */

const { NCSVParser, NCSVWriter, NCSVUtils } = require('./ncsv.js');

console.log('='.repeat(60));
console.log('🚀 NCSV Parser for Node.js - Quick Start');
console.log('   60% fewer tokens than JSON for LLM applications');
console.log('='.repeat(60));

// 1. Basic Example
console.log('\n📝 1. Basic NCSV Example:');
console.log('-'.repeat(40));

const simpleNCSV = `id,name,role,salary
1,Alice Johnson,Developer,95000
2,Bob Smith,Designer,87000
3,Charlie Brown,Manager,105000`;

console.log('Input NCSV:');
console.log(simpleNCSV);

const parser = new NCSVParser();
const employees = parser.parse(simpleNCSV);

console.log('\nParsed JavaScript Objects:');
console.log(employees);

// 2. Nested Objects Example
console.log('\n🏢 2. Nested Objects Example:');
console.log('-'.repeat(40));

const nestedNCSV = `id,employee{name,department,level},contact{email,phone}
1,Alice Johnson,Engineering,Senior,alice@tech.com,555-0100
2,Bob Smith,Design,Mid,bob@tech.com,555-0200`;

console.log('Input NCSV with nested objects:');
console.log(nestedNCSV);

const nestedData = parser.parse(nestedNCSV);
console.log('\nAccessing nested data:');
nestedData.forEach(emp => {
  console.log(`${emp.employee.name} (${emp.employee.level} ${emp.employee.department}) - ${emp.contact.email}`);
});

// 3. Arrays Example
console.log('\n📚 3. Arrays Example:');
console.log('-'.repeat(40));

const arrayNCSV = `developer,languages[0,1,2],years[0,1,2]
Alice,JavaScript,Python,Go,5,3,1
Bob,Java,Kotlin,Swift,7,2,1`;

console.log('Input NCSV with arrays:');
console.log(arrayNCSV);

const devs = parser.parse(arrayNCSV);
console.log('\nDeveloper skills:');
devs.forEach(dev => {
  const skills = dev.languages.map((lang, i) => `${lang}(${dev.years[i]}y)`).join(', ');
  console.log(`${dev.developer}: ${skills}`);
});

// 4. Writing NCSV from Objects
console.log('\n✍️  4. Writing NCSV from JavaScript Objects:');
console.log('-'.repeat(40));

const projectData = [
  {
    id: 1,
    project: { name: 'Website Redesign', status: 'active' },
    team: ['Alice', 'Bob', 'Charlie'],
    budget: 50000
  },
  {
    id: 2,
    project: { name: 'Mobile App', status: 'planning' },
    team: ['David', 'Eve', 'Frank'],
    budget: 75000
  }
];

console.log('JavaScript Objects:');
console.log(JSON.stringify(projectData[0], null, 2));

const writer = new NCSVWriter();
const outputNCSV = writer.write(projectData);

console.log('\nGenerated NCSV:');
console.log(outputNCSV);

// 5. JSON ↔ NCSV Conversion
console.log('\n🔄 5. JSON ↔ NCSV Conversion:');
console.log('-'.repeat(40));

const originalJSON = [
  { id: 1, product: 'Laptop', price: 1299.99, inStock: true },
  { id: 2, product: 'Mouse', price: 29.99, inStock: false }
];

console.log('Original JSON:');
console.log(JSON.stringify(originalJSON, null, 2));

const ncsv = NCSVUtils.jsonToNCSV(originalJSON);
console.log('\nConverted to NCSV:');
console.log(ncsv);

const backToJSON = NCSVUtils.ncsvToJSON(ncsv);
console.log('\nConverted back to JSON:');
console.log(backToJSON);

// 6. Token Comparison
console.log('\n💰 6. Token & Size Comparison:');
console.log('-'.repeat(40));

const sampleData = [
  {
    id: 1,
    user: { name: 'Alice Johnson', role: 'Developer' },
    location: { city: 'New York', country: 'USA' },
    skills: ['JavaScript', 'React', 'Node.js']
  },
  {
    id: 2,
    user: { name: 'Bob Smith', role: 'Designer' },
    location: { city: 'London', country: 'UK' },
    skills: ['Figma', 'Sketch', 'CSS']
  }
];

const ncsvFormat = NCSVUtils.jsonToNCSV(sampleData);
const jsonCompact = JSON.stringify(sampleData);
const jsonPretty = JSON.stringify(sampleData, null, 2);

console.log(`NCSV Size: ${ncsvFormat.length} bytes`);
console.log(`JSON Compact: ${jsonCompact.length} bytes`);
console.log(`JSON Pretty: ${jsonPretty.length} bytes`);

const compactSavings = ((jsonCompact.length - ncsvFormat.length) / jsonCompact.length * 100).toFixed(1);
const prettySavings = ((jsonPretty.length - ncsvFormat.length) / jsonPretty.length * 100).toFixed(1);

console.log(`\nSavings vs Compact JSON: ${compactSavings}%`);
console.log(`Savings vs Pretty JSON: ${prettySavings}%`);

// 7. Installation Instructions
console.log('\n📦 Installation & Usage:');
console.log('='.repeat(60));

console.log(`
1. Install via npm:
   npm install ncsv-parser

2. Import in your project:
   const { NCSVParser, NCSVWriter, NCSVUtils } = require('ncsv-parser');

3. Parse NCSV:
   const parser = new NCSVParser();
   const data = parser.parse(ncsvString);

4. Write NCSV:
   const writer = new NCSVWriter();
   const ncsv = writer.write(data);

5. Convert formats:
   const ncsv = NCSVUtils.jsonToNCSV(jsonData);
   const json = NCSVUtils.ncsvToJSON(ncsvData);
`);

console.log('='.repeat(60));
console.log('✨ Ready to save 60% on LLM tokens!');
console.log('📖 Full docs: https://github.com/yourusername/ncsv-parser');
console.log('='.repeat(60));
