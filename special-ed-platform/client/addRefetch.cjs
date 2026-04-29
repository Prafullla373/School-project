const fs = require('fs');
const path = require('path');

function processDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      processDir(fullPath);
    } else if (fullPath.endsWith('.jsx')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      let modified = false;

      // Match useQuery({ ... })
      const regex = /useQuery\(\s*\{([^}]+)\}\s*\)/g;
      
      content = content.replace(regex, (match, inner) => {
        if (!inner.includes('refetchInterval')) {
          modified = true;
          return `useQuery({ refetchInterval: 15000, ${inner}})`;
        }
        return match;
      });

      // Special case where the object spans multiple lines and ends differently
      // The previous regex might not catch everything if it has nested objects.
      // Let's use a simpler line-by-line approach for single-line useQuery calls which are 99% of them.
      const lines = content.split('\n');
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].includes('useQuery({') && !lines[i].includes('refetchInterval')) {
          lines[i] = lines[i].replace('useQuery({', 'useQuery({ refetchInterval: 15000,');
          modified = true;
        }
      }
      content = lines.join('\n');

      if (modified) {
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log(`Updated: ${fullPath}`);
      }
    }
  }
}

processDir('d:/School-project/special-ed-platform/client/src');
console.log('Done!');
