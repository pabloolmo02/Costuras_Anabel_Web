const fs = require('fs');
const path = require('path');

const sourceDir = 'C:\\Users\\Pablo\\Desktop\\WEBS\\PATRONES DE PAGO';
const targetDir = path.join(__dirname, '..', '..', 'public', 'images', 'patrones');
const jsonPath = path.join(__dirname, '..', 'data', 'patterns.json');

// Create the target directory if it doesn't exist
if (!fs.existsSync(targetDir)) {
  fs.mkdirSync(targetDir, { recursive: true });
}

// Read the JSON database
const patterns = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

// Read the subdirectories in sourceDir
const dirs = fs.readdirSync(sourceDir, { withFileTypes: true })
  .filter(dirent => dirent.isDirectory());

let count = 0;

for (const dirent of dirs) {
  const dirName = dirent.name;
  // extract the number at the beginning (e.g., "1.GATITA DE TELA" or "12. RIÑONERA")
  const match = dirName.match(/^(\d+)\./);
  if (!match) {
    console.log(`Skipped directory: ${dirName}`);
    continue;
  }

  const num = match[1];

  // Look for image files inside this directory
  const files = fs.readdirSync(path.join(sourceDir, dirName));
  const imageFile = files.find(f => /\.(jpg|jpeg|png|webp|gif)$/i.test(f));

  if (imageFile) {
    const ext = path.extname(imageFile);
    const targetFileName = `pat-${num}${ext}`;
    const sourceFilePath = path.join(sourceDir, dirName, imageFile);
    const targetFilePath = path.join(targetDir, targetFileName);

    // copy file
    fs.copyFileSync(sourceFilePath, targetFilePath);
    console.log(`Copied ${dirName}/${imageFile} to ${targetFileName}`);
    count++;

    // update JSON
    const patternId = `pat-${num}`;
    const patternObj = patterns.find(p => p.id === patternId);
    if (patternObj) {
      patternObj.imageUrl = `/images/patrones/${targetFileName}`;
    }
  } else {
    console.log(`No image found for pattern ${num} in ${dirName}`);
  }
}

// Write the updated JSON
fs.writeFileSync(jsonPath, JSON.stringify(patterns, null, 2), 'utf8');

console.log(`\nImport complete! Processed ${count} images.`);
