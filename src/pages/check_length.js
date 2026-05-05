
import fs from 'fs';
const content = fs.readFileSync('c:/Users/User/Desktop/SaaS/internal-saas/src/pages/Dashboard.jsx', 'utf8');
const match = content.match(/<path\s+d="([^"]+)"/);
if (match) {
  console.log('Path length:', match[1].length);
}
