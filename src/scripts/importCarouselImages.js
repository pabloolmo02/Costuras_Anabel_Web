const fs = require('fs');
const path = require('path');

const sourceDir = 'C:\\Users\\Pablo\\Desktop\\WEBS\\PATRONES DE PAGO';
const targetDir = path.join(__dirname, '..', '..', 'public', 'images', 'patrones');
const jsonPath = path.join(__dirname, '..', 'data', 'patterns.json');

const patterns = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

const dirs = fs.readdirSync(sourceDir, { withFileTypes: true })
  .filter(dirent => dirent.isDirectory());

let count = 0;

for (const dirent of dirs) {
  const dirName = dirent.name;
  const match = dirName.match(/^(\d+)\./);
  if (!match) continue;

  const num = match[1];
  const patternId = `pat-${num}`;
  const patternObj = patterns.find(p => p.id === patternId);
  
  if (!patternObj) continue;

  const files = fs.readdirSync(path.join(sourceDir, dirName));
  const imageFiles = files.filter(f => /\.(jpg|jpeg|png|webp|gif)$/i.test(f));

  if (imageFiles.length > 0) {
    const primaryImg = imageFiles[0];
    const ext = path.extname(primaryImg);
    const targetFileName = `pat-${num}${ext}`;
    fs.copyFileSync(path.join(sourceDir, dirName, primaryImg), path.join(targetDir, targetFileName));
    patternObj.imageUrl = `/images/patrones/${targetFileName}`;
    count++;

    const additionalTargetNames = [];
    for (let i = 1; i < imageFiles.length; i++) {
        const addImg = imageFiles[i];
        const addExt = path.extname(addImg);
        const addTargetFileName = `pat-${num}-${i + 1}${addExt}`;
        fs.copyFileSync(path.join(sourceDir, dirName, addImg), path.join(targetDir, addTargetFileName));
        additionalTargetNames.push(`/images/patrones/${addTargetFileName}`);
        count++;
    }
    
    if (additionalTargetNames.length > 0) {
        patternObj.additionalImages = additionalTargetNames;
    } else {
        delete patternObj.additionalImages;
    }
  }
}

fs.writeFileSync(jsonPath, JSON.stringify(patterns, null, 2), 'utf8');
console.log(`Import complete! Processed ${count} images total.`);
