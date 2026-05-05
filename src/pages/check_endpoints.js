
import fs from 'fs';
const content = fs.readFileSync('c:/Users/User/Desktop/SaaS/internal-saas/src/pages/Dashboard.jsx', 'utf8');
const match = content.match(/<path\s+d="([^"]+)"/);
const d = match[1];

let curX = 0, curY = 0;
let startX = 0, startY = 0;

const commands = d.match(/[a-zA-Z][^a-zA-Z]*/g);
for (const cmd of commands) {
  const type = cmd[0];
  const args = cmd.slice(1).trim().split(/[\s,]+/).filter(x => x !== '').map(Number);
  
  if (type === 'M') {
    startX = curX = args[0];
    startY = curY = args[1];
  } else if (type === 'l') {
    for (let i = 0; i < args.length; i += 2) {
      curX += args[i];
      curY += args[i+1];
    }
  }
}

console.log('Start point:', startX, startY);
console.log('End point:', curX, curY);
console.log('Distance:', Math.sqrt((curX - startX)**2 + (curY - startY)**2));
