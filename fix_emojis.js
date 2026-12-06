const fs = require('fs');

const files = [
  'e-commerce-cart/src/pages/AdminDashboard.jsx',
  'e-commerce-cart/src/pages/StudentDashboard.jsx',
  'e-commerce-cart/src/pages/TeacherDashboard.jsx',
];

const replacements = [
  ['ðŸ"Š', '📊'],
  ['ðŸ›ï¸', '🏛️'],
  ['ðŸ"š', '📚'],
  ['ðŸš¨', '🚨'],
  ['âš™ï¸', '⚙️'],
  ['ðŸ"…', '📅'],
  ['ðŸ"Œ', '📌'],
  ['â†'', '→'],
  ['âœ…', '✅'],
  ['ðŸ"‹', '📋'],
  ['ðŸ"ˆ', '📈'],
];

for (const file of files) {
  let content = fs.readFileSync(file, 'utf8');
  for (const [bad, good] of replacements) {
    content = content.split(bad).join(good);
  }
  fs.writeFileSync(file, content, 'utf8');
  console.log('Fixed:', file);
}
