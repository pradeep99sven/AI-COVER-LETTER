import { jsPDF } from 'jspdf';
import { AlignmentType, BorderStyle, Document, Packer, Paragraph, TextRun } from 'docx';
import type { CoverLetterRecord } from '../types/coverLetter';
import { buildSafeFileName, formatShortDate, splitParagraphs } from './letterFormatting';

export function exportCoverLetterToPdf(letter: CoverLetterRecord): void {
  const doc = new jsPDF({ unit: 'pt', format: 'letter' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const marginX = 58;
  const maxWidth = pageWidth - marginX * 2;
  let cursorY = 58;

  const contactParts = [letter.email, letter.phone, letter.location].filter(Boolean);
  const dateLabel = formatShortDate(letter.updatedAt || new Date().toISOString());

  if (letter.templateId === 'classic') {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(15, 23, 42);
    doc.text(letter.fullName || 'Candidate Name', pageWidth / 2, cursorY, { align: 'center' });
    cursorY += 18;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(71, 85, 105);
    doc.text(contactParts.join('  •  '), pageWidth / 2, cursorY, { align: 'center' });
    cursorY += 16;

    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.75);
    doc.line(marginX, cursorY, pageWidth - marginX, cursorY);
    cursorY += 26;
  } else if (letter.templateId === 'modern') {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.setTextColor(30, 64, 175);
    doc.text(letter.fullName || 'Candidate Name', marginX, cursorY);
    cursorY += 18;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(71, 85, 105);
    doc.text(`${letter.jobTitle}  |  ${contactParts.join('  •  ')}`, marginX, cursorY);
    cursorY += 16;

    doc.setDrawColor(37, 99, 235);
    doc.setLineWidth(1.2);
    doc.line(marginX, cursorY, pageWidth - marginX, cursorY);
    cursorY += 26;
  } else {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(15, 23, 42);
    doc.text(letter.fullName || 'Candidate Name', marginX, cursorY);
    cursorY += 15;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(100, 116, 139);
    doc.text(contactParts.join('  /  '), marginX, cursorY);
    cursorY += 28;
  }

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(dateLabel, marginX, cursorY);
  cursorY += 16;

  if (letter.hiringManagerName || letter.companyName) {
    doc.setTextColor(30, 41, 59);
    if (letter.hiringManagerName) {
      doc.text(letter.hiringManagerName, marginX, cursorY);
      cursorY += 14;
    }
    if (letter.companyName) {
      doc.text(letter.companyName, marginX, cursorY);
      cursorY += 14;
    }
    doc.setTextColor(71, 85, 105);
    doc.text(`Re: ${letter.jobTitle}`, marginX, cursorY);
    cursorY += 24;
  }

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.8);
  doc.setTextColor(15, 23, 42);

  const paragraphs = splitParagraphs(letter.generatedContent);
  for (const para of paragraphs) {
    const lines = doc.splitTextToSize(para, maxWidth) as string[];
    const blockHeight = lines.length * 15.5 + 12;

    if (cursorY + blockHeight > doc.internal.pageSize.getHeight() - 56) {
      doc.addPage();
      cursorY = 58;
    }

    doc.text(lines, marginX, cursorY, { lineHeightFactor: 1.45 });
    cursorY += blockHeight;
  }

  const filename = buildSafeFileName(letter.fullName, letter.companyName, letter.jobTitle, 'pdf');
  doc.save(filename);
}

export async function exportCoverLetterToDocx(letter: CoverLetterRecord): Promise<void> {
  const contactLine = [letter.email, letter.phone, letter.location].filter(Boolean).join('  •  ');
  const dateLabel = formatShortDate(letter.updatedAt || new Date().toISOString());
  const isClassic = letter.templateId === 'classic';

  const children: Paragraph[] = [
    new Paragraph({
      alignment: isClassic ? AlignmentType.CENTER : AlignmentType.LEFT,
      spacing: { after: 80 },
      children: [
        new TextRun({
          text: letter.fullName || 'Candidate Name',
          bold: true,
          size: 32,
          color: letter.templateId === 'modern' ? '1E40AF' : '0F172A',
          font: 'Calibri',
        }),
      ],
    }),
    new Paragraph({
      alignment: isClassic ? AlignmentType.CENTER : AlignmentType.LEFT,
      spacing: { after: 200 },
      border: {
        bottom: {
          color: letter.templateId === 'modern' ? '2563EB' : 'CBD5E1',
          space: 10,
          style: BorderStyle.SINGLE,
          size: 6,
        },
      },
      children: [
        new TextRun({
          text: contactLine,
          size: 20,
          color: '475569',
          font: 'Calibri',
        }),
      ],
    }),
    new Paragraph({
      spacing: { before: 160, after: 120 },
      children: [
        new TextRun({
          text: dateLabel,
          size: 21,
          color: '64748B',
          font: 'Calibri',
        }),
      ],
    }),
  ];

  if (letter.hiringManagerName) {
    children.push(
      new Paragraph({
        spacing: { after: 40 },
        children: [new TextRun({ text: letter.hiringManagerName, size: 22, color: '0F172A', font: 'Calibri' })],
      })
    );
  }

  if (letter.companyName) {
    children.push(
      new Paragraph({
        spacing: { after: 40 },
        children: [new TextRun({ text: letter.companyName, size: 22, color: '0F172A', font: 'Calibri' })],
      })
    );
  }

  children.push(
    new Paragraph({
      spacing: { after: 220 },
      children: [
        new TextRun({
          text: `Re: ${letter.jobTitle}`,
          bold: true,
          size: 21,
          color: '334155',
          font: 'Calibri',
        }),
      ],
    })
  );

  for (const para of splitParagraphs(letter.generatedContent)) {
    children.push(
      new Paragraph({
        spacing: { after: 180, line: 300 },
        children: [
          new TextRun({
            text: para,
            size: 22,
            color: '0F172A',
            font: 'Calibri',
          }),
        ],
      })
    );
  }

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 1080,
              right: 1080,
              bottom: 1080,
              left: 1080,
            },
          },
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = buildSafeFileName(letter.fullName, letter.companyName, letter.jobTitle, 'docx');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
