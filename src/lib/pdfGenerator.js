import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

/**
 * Generate and download a PDF report of the user's data
 * @param {Object} user - The user object
 * @param {Array} sessions - Array of session objects
 * @param {Array} achievements - Array of available achievement definitions (to cross-reference)
 */
export function generatePDF(user, sessions = [], achievementDefs = [], unlockedAchievementIds = []) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.width;
  
  // ── Header ───────────────────────────────────────
  doc.setFillColor(79, 70, 229); // Primary color
  doc.rect(0, 0, pageWidth, 40, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text("AI Interview Platform", 14, 20);
  
  doc.setFontSize(14);
  doc.setFont('helvetica', 'normal');
  doc.text("User Data Export", 14, 30);
  
  doc.setFontSize(10);
  doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 36);

  // ── User Profile ──────────────────────────────────
  let y = 55;
  doc.setTextColor(33, 33, 33);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text("User Profile", 14, y);
  
  y += 10;
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.text(`Name: ${user.name || 'N/A'}`, 14, y);
  doc.text(`Email: ${user.email || 'N/A'}`, 14, y + 8);
  doc.text(`Role: ${user.targetRole || 'Not specified'}`, 14, y + 16);
  doc.text(`Experience: ${user.experienceLevel || 'Not specified'}`, 100, y);
  doc.text(`Joined: ${new Date(user.createdAt || Date.now()).toLocaleDateString()}`, 100, y + 8);

  // ── Statistics ────────────────────────────────────
  y += 30;
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text("Statistics", 14, y);
  
  y += 10;
  // Draw stats box
  const stats = [
    { label: 'Level', value: user.level || 1 },
    { label: 'XP', value: user.xp || 0 },
    { label: 'Streak', value: `${user.streak || 0} days` },
    { label: 'Avg Score', value: `${user.avgScore || 0}%` },
    { label: 'Total Sessions', value: sessions.length || 0 },
  ];

  let x = 14;
  stats.forEach(stat => {
    doc.setFillColor(245, 247, 250);
    doc.setDrawColor(220, 220, 220);
    doc.roundedRect(x, y, 35, 25, 2, 2, 'FD');
    
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(stat.label, x + 17.5, y + 8, { align: 'center' });
    
    doc.setFontSize(14);
    doc.setTextColor(33, 33, 33);
    doc.setFont('helvetica', 'bold');
    doc.text(String(stat.value), x + 17.5, y + 18, { align: 'center' });
    
    x += 38;
  });

  // ── Achievements ──────────────────────────────────
  y += 40;
  doc.setFontSize(16);
  doc.setTextColor(33, 33, 33);
  doc.text("Unlocked Achievements", 14, y);
  
  y += 10;
  const unlockedIds = unlockedAchievementIds.length > 0 ? unlockedAchievementIds : (user.unlockedAchievements || []);
  if (unlockedIds.length > 0) {
    const unlockedNames = unlockedIds.map(id => {
      const def = achievementDefs.find(a => a.id === id);
      return def ? def.name : id; // Use name, fallback to ID
    }).join(', ');
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const splitText = doc.splitTextToSize(unlockedNames, pageWidth - 28);
    doc.text(splitText, 14, y);
    y += splitText.length * 5;
  } else {
    doc.setFontSize(10);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(150, 150, 150);
    doc.text("No achievements unlocked yet.", 14, y);
    y += 10;
  }

  // ── Session History with AutoTable ────────────────
  y += 15;
  doc.setFontSize(16);
  doc.setTextColor(33, 33, 33);
  doc.setFont('helvetica', 'bold');
  doc.text("Session History", 14, y);
  
  const tableRows = sessions.map(s => [
    new Date(s.date).toLocaleDateString(),
    s.type || 'General',
    s.difficulty || 'Medium',
    s.duration ? `${s.duration} min` : '-',
    s.score ? `${s.score}%` : '-'
  ]);

  autoTable(doc, {
    startY: y + 5,
    head: [['Date', 'Type', 'Difficulty', 'Duration', 'Score']],
    body: tableRows,
    headStyles: { fillColor: [79, 70, 229], textColor: 255 },
    alternateRowStyles: { fillColor: [245, 247, 250] },
    margin: { top: 20 },
    theme: 'grid',
    styles: { fontSize: 10, cellPadding: 3 },
  });

  // Save the PDF
  doc.save(`interview-data-export-${new Date().toISOString().split('T')[0]}.pdf`);
}
