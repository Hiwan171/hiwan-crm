
import fs from 'fs';
const content = fs.readFileSync('c:/Users/User/Desktop/SaaS/internal-saas/src/pages/Dashboard.jsx', 'utf8');
const match = content.match(/<path\s+d="([^"]+)"/);
if (match) {
  const d = match[1];
  const commands = d.match(/[a-zA-Z]/g);
  console.log('Unique commands:', [...new Set(commands)]);
} else {
  console.log('Path not found');
}
