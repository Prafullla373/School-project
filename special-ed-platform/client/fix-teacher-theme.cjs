const fs = require('fs');
const path = require('path');

const targetFiles = [
  'TeacherDashboard.jsx',
  'TeacherSchedule.jsx',
  'TeacherStudents.jsx',
  'TeacherStudentRegister.jsx',
  'TeacherStudentProfiles.jsx',
  'TeacherAttendance.jsx',
  'TeacherRewardsProgress.jsx',
  'TeacherRewards.jsx',
  'TeacherParentMessages.jsx',
  'TeacherNotifications.jsx',
  'TeacherAnnouncements.jsx',
  'TeacherPerformanceAnalytics.jsx',
  'TeacherAnalytics.jsx',
  'TeacherFeedbackPage.jsx',
  'TeacherGenerateReports.jsx',
  'TeacherMonthlyReports.jsx'
];

const basePath = path.join(__dirname, 'src', 'pages', 'teacher');

for (const f of targetFiles) {
  const p = path.join(basePath, f);
  if (!fs.existsSync(p)) continue;
  
  let content = fs.readFileSync(p, 'utf-8');

  // If we already inserted 'const tc =', skip to avoid duplicates
  if (content.includes('const tc = darkMode ?')) {
     continue;
  }
  
  // Try to find where to inject our theme variables
  // Typically after: const { darkMode } = useTheme(); OR const D = darkMode; OR just inside the component.
  
  // We will simply replace hardcoded colors.
  // We can just rely on the assumption that D, tc, sc, borderCol, inputBg, etc. are defined or we can define them dynamically per component. 
  // It is safer to make global fixes per file manually, but here is a simple regex that replaces occurrences with D?x:y directly to avoid variable scope issues:

  // color: '#fff' -> color: darkMode ? '#fff' : '#1e293b'
  content = content.replace(/color:\s*['"]#fff['"]/g, 'color: darkMode ? \'#fff\' : \'#1e293b\'');
  content = content.replace(/color:\s*['"]#ffffff['"]/g, 'color: darkMode ? \'#ffffff\' : \'#1e293b\'');
  
  // color: 'rgba(255,255,255,.X)' -> color: darkMode ? 'rgba(255,255,255,.X)' : '#64748b'
  content = content.replace(/color:\s*['"]rgba\(255,\s*255,\s*255,\s*\.?([0-9]+)\)['"]/g, 'color: darkMode ? \'rgba(255,255,255,.$1)\' : \'#64748b\'');

  // background: 'rgba(255,255,255,.0X)' -> background: darkMode ? 'rgba(255,255,255,.0X)' : '#f8fafc'
  content = content.replace(/background:\s*['"]rgba\(255,\s*255,\s*255,\s*\.0([1-9])\)['"]/g, 'background: darkMode ? \'rgba(255,255,255,.0$1)\' : \'#f2f5f9\'');
  
  // background: 'rgba(255,255,255,.X)' -> background: darkMode ? 'rgba... ' : '#e2e8f0'
  content = content.replace(/background:\s*['"]rgba\(255,\s*255,\s*255,\s*\.([1-9])\)['"]/g, 'background: darkMode ? \'rgba(255,255,255,.$1)\' : \'#e2e8f0\'');

  // border: '1px solid rgba(255,255,255,.06)' -> border: `1px solid ${darkMode ? 'rgba(255...)' : '#e2e8f0'}`
  // Since we don't want to mess up string templates recklessly, we'll replace the full border string with a template literal.
  content = content.replace(/border(?:Bottom|Top|Left|Right)?:\s*['"]([0-9a-z.]*\s+(?:solid|dashed)\s+rgba\(255,\s*255,\s*255,\s*\.?[0-9]+\))['"]/ig, function(match, p1) {
      if (match.includes('borderBottom:')) return `borderBottom: darkMode ? '${p1}' : '1px solid #e2e8f0'`;
      if (match.includes('borderTop:')) return `borderTop: darkMode ? '${p1}' : '1px solid #e2e8f0'`;
      if (match.includes('borderLeft:')) return `borderLeft: darkMode ? '${p1}' : '1px solid #e2e8f0'`;
      if (match.includes('borderRight:')) return `borderRight: darkMode ? '${p1}' : '1px solid #e2e8f0'`;
      return `border: darkMode ? '${p1}' : '1px solid #e2e8f0'`;
  });

  fs.writeFileSync(p, content);
  console.log('Fixed', f);
}
