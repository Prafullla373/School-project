const fs = require('fs');
const path = require('path');

function processDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      processDir(fullPath);
    } else if (fullPath.endsWith('.jsx') || fullPath.endsWith('.js')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      
      if (content.includes('refetchInterval: 15000')) {
        content = content.replace(/refetchInterval: 15000/g, 'refetchInterval: 1000');
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log(`Updated to 1s: ${fullPath}`);
      }
    }
  }
}

processDir('d:/School-project/special-ed-platform/client/src');
console.log('Done!');
