import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { Ticket, DashboardStats } from '@/types/ticket';

const COLORS = {
  primary: [23, 37, 84] as [number, number, number],        // Deep navy
  primaryLight: [59, 130, 246] as [number, number, number], // Blue accent
  secondary: [71, 85, 105] as [number, number, number],     // Slate gray
  success: [16, 122, 87] as [number, number, number],       // Muted green
  warning: [161, 98, 7] as [number, number, number],        // Amber
  danger: [185, 28, 28] as [number, number, number],        // Deep red
  dark: [15, 23, 42] as [number, number, number],           // Almost black
  muted: [100, 116, 139] as [number, number, number],       // Light gray
  lightBg: [248, 250, 252] as [number, number, number],     // Very light gray
  border: [226, 232, 240] as [number, number, number],      // Border gray
  white: [255, 255, 255] as [number, number, number],
};

const PRIORITY_COLORS: Record<string, [number, number, number]> = {
  low: [16, 122, 87],
  medium: [161, 98, 7],
  high: [194, 65, 12],
  critical: [185, 28, 28],
};

const STATUS_COLORS: Record<string, [number, number, number]> = {
  open: [59, 130, 246],
  assigned: [124, 58, 237],
  in_progress: [161, 98, 7],
  resolved: [16, 122, 87],
  cancelled: [100, 116, 139],
};

export function generateTicketReport(tickets: Ticket[], stats: DashboardStats, userName: string): void {
  const doc = new jsPDF('p', 'mm', 'a4');
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  let yPos = 0;

  // ============ HEADER SECTION ============
  // Clean header with subtle gradient effect using layered rectangles
  doc.setFillColor(...COLORS.primary);
  doc.rect(0, 0, pageWidth, 38, 'F');
  
  // Subtle accent line
  doc.setFillColor(...COLORS.primaryLight);
  doc.rect(0, 38, pageWidth, 1.5, 'F');

  // Company branding
  doc.setTextColor(...COLORS.white);
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('TICKETFLOW', margin, 16);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('Ticket Management System', margin, 23);

  // Report title on right
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('TICKET REPORT', pageWidth - margin, 14, { align: 'right' });
  
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  const generatedDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
  const generatedTime = new Date().toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
  doc.text(`Generated: ${generatedDate} at ${generatedTime}`, pageWidth - margin, 21, { align: 'right' });
  doc.text(`Prepared by: ${userName}`, pageWidth - margin, 28, { align: 'right' });

  yPos = 50;

  // ============ EXECUTIVE SUMMARY ============
  doc.setTextColor(...COLORS.dark);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Executive Summary', margin, yPos);
  
  // Underline
  doc.setDrawColor(...COLORS.border);
  doc.setLineWidth(0.3);
  doc.line(margin, yPos + 2, margin + 38, yPos + 2);
  
  yPos += 12;

  // Summary metrics in clean boxes
  const boxWidth = (pageWidth - margin * 2 - 12) / 4;
  const boxHeight = 22;
  
  const summaryData = [
    { label: 'Total Tickets', value: stats.total.toString(), sublabel: 'All records' },
    { label: 'Open', value: stats.open.toString(), sublabel: 'Awaiting action' },
    { label: 'In Progress', value: stats.inProgress.toString(), sublabel: 'Being resolved' },
    { label: 'Resolved', value: stats.resolved.toString(), sublabel: 'Completed' },
  ];

  summaryData.forEach((item, index) => {
    const x = margin + index * (boxWidth + 4);
    
    // Box background
    doc.setFillColor(...COLORS.lightBg);
    doc.setDrawColor(...COLORS.border);
    doc.setLineWidth(0.2);
    doc.roundedRect(x, yPos, boxWidth, boxHeight, 1, 1, 'FD');
    
    // Value
    doc.setTextColor(...COLORS.primary);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text(item.value, x + boxWidth / 2, yPos + 10, { align: 'center' });

    // Label
    doc.setTextColor(...COLORS.dark);
    doc.setFontSize(7);
    doc.setFont('helvetica', 'bold');
    doc.text(item.label.toUpperCase(), x + boxWidth / 2, yPos + 16, { align: 'center' });
    
    // Sublabel
    doc.setTextColor(...COLORS.muted);
    doc.setFontSize(6);
    doc.setFont('helvetica', 'normal');
    doc.text(item.sublabel, x + boxWidth / 2, yPos + 20, { align: 'center' });
  });

  yPos += boxHeight + 16;

  // ============ PRIORITY DISTRIBUTION ============
  doc.setTextColor(...COLORS.dark);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Priority Distribution', margin, yPos);
  
  doc.setDrawColor(...COLORS.border);
  doc.line(margin, yPos + 2, margin + 42, yPos + 2);
  
  yPos += 10;

  const priorityCounts = {
    low: tickets.filter(t => t.priority === 'low').length,
    medium: tickets.filter(t => t.priority === 'medium').length,
    high: tickets.filter(t => t.priority === 'high').length,
    critical: tickets.filter(t => t.priority === 'critical').length,
  };

  const totalTickets = tickets.length || 1;
  const priorityBarWidth = pageWidth - margin * 2;
  const priorityBarHeight = 8;

  // Background bar
  doc.setFillColor(...COLORS.lightBg);
  doc.roundedRect(margin, yPos, priorityBarWidth, priorityBarHeight, 2, 2, 'F');

  // Stacked priority segments
  let xOffset = margin;
  const priorityOrder = ['low', 'medium', 'high', 'critical'] as const;
  
  priorityOrder.forEach((priority) => {
    const count = priorityCounts[priority];
    const width = (count / totalTickets) * priorityBarWidth;
    if (width > 0) {
      doc.setFillColor(...PRIORITY_COLORS[priority]);
      doc.rect(xOffset, yPos, width, priorityBarHeight, 'F');
      xOffset += width;
    }
  });

  yPos += priorityBarHeight + 6;

  // Priority legend
  const legendItemWidth = (priorityBarWidth - 12) / 4;
  const priorityLabels = [
    { key: 'low', label: 'Low', color: PRIORITY_COLORS.low },
    { key: 'medium', label: 'Medium', color: PRIORITY_COLORS.medium },
    { key: 'high', label: 'High', color: PRIORITY_COLORS.high },
    { key: 'critical', label: 'Critical', color: PRIORITY_COLORS.critical },
  ];

  priorityLabels.forEach((item, index) => {
    const x = margin + index * (legendItemWidth + 4);
    
    // Color dot
    doc.setFillColor(...item.color);
    doc.circle(x + 3, yPos + 2, 2, 'F');
    
    // Label and count
    doc.setTextColor(...COLORS.dark);
    doc.setFontSize(7);
    doc.setFont('helvetica', 'normal');
    doc.text(`${item.label}: ${priorityCounts[item.key as keyof typeof priorityCounts]}`, x + 7, yPos + 3);
  });

  yPos += 16;

  // ============ DETAILED TICKET TABLE ============
  doc.setTextColor(...COLORS.dark);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Detailed Ticket List', margin, yPos);
  
  doc.setDrawColor(...COLORS.border);
  doc.line(margin, yPos + 2, margin + 42, yPos + 2);
  
  yPos += 6;

  const tableData = tickets.map(ticket => [
    ticket.id.slice(0, 6).toUpperCase(),
    ticket.title.length > 35 ? ticket.title.slice(0, 35) + '...' : ticket.title,
    ticket.priority.charAt(0).toUpperCase() + ticket.priority.slice(1),
    ticket.status.replace('_', ' ').split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
    ticket.createdByName.split(' ')[0],
    ticket.assignedToName ? ticket.assignedToName.split(' ')[0] : '—',
    new Date(ticket.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
  ]);

  autoTable(doc, {
    startY: yPos,
    head: [['ID', 'Title', 'Priority', 'Status', 'Created By', 'Assigned', 'Date']],
    body: tableData,
    theme: 'plain',
    styles: {
      fontSize: 7.5,
      cellPadding: 3,
      lineColor: COLORS.border,
      lineWidth: 0.1,
    },
    headStyles: {
      fillColor: COLORS.primary,
      textColor: COLORS.white,
      fontStyle: 'bold',
      fontSize: 7,
      cellPadding: 4,
    },
    bodyStyles: {
      textColor: COLORS.dark,
    },
    alternateRowStyles: {
      fillColor: COLORS.lightBg,
    },
    columnStyles: {
      0: { cellWidth: 16, fontStyle: 'bold', textColor: COLORS.muted },
      1: { cellWidth: 55 },
      2: { cellWidth: 18 },
      3: { cellWidth: 24 },
      4: { cellWidth: 22 },
      5: { cellWidth: 20 },
      6: { cellWidth: 18 },
    },
    margin: { left: margin, right: margin },
    didParseCell: (data) => {
      // Style priority column
      if (data.section === 'body' && data.column.index === 2) {
        const priority = data.cell.raw?.toString().toLowerCase() || '';
        if (PRIORITY_COLORS[priority]) {
          data.cell.styles.textColor = PRIORITY_COLORS[priority];
          data.cell.styles.fontStyle = 'bold';
        }
      }
      // Style status column
      if (data.section === 'body' && data.column.index === 3) {
        const statusRaw = data.cell.raw?.toString().toLowerCase().replace(' ', '_') || '';
        if (STATUS_COLORS[statusRaw]) {
          data.cell.styles.textColor = STATUS_COLORS[statusRaw];
          data.cell.styles.fontStyle = 'bold';
        }
      }
    },
  });

  // ============ FOOTER ============
  const totalPages = doc.getNumberOfPages();
  
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    
    // Footer line
    doc.setDrawColor(...COLORS.border);
    doc.setLineWidth(0.3);
    doc.line(margin, pageHeight - 14, pageWidth - margin, pageHeight - 14);
    
    // Footer text
    doc.setTextColor(...COLORS.muted);
    doc.setFontSize(7);
    doc.setFont('helvetica', 'normal');
    doc.text('TicketFlow | Enterprise Ticket Management', margin, pageHeight - 9);
    doc.text('Confidential', pageWidth / 2, pageHeight - 9, { align: 'center' });
    doc.text(`Page ${i} of ${totalPages}`, pageWidth - margin, pageHeight - 9, { align: 'right' });
  }

  // Save the PDF
  const filename = `TicketFlow-Report-${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(filename);
}
