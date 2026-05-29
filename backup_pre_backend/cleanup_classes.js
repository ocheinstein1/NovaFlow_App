const fs = require('fs');

const files = [
  'c:/Users/matrixslims/Desktop/NovaFlow/profile/code.html',
  'c:/Users/matrixslims/Desktop/NovaFlow/smart_calendar/code.html',
  'c:/Users/matrixslims/Desktop/NovaFlow/home_dashboard/code.html'
];

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  content = content.replace(/bg-slate-900\/40/g, 'bg-surface-variant/40');
  content = content.replace(/text-slate-400/g, 'text-on-surface-variant');
  content = content.replace(/text-slate-200/g, 'text-on-surface');
  content = content.replace(/text-white/g, 'text-on-surface');
  fs.writeFileSync(file, content);
});

console.log('Cleanup complete');
