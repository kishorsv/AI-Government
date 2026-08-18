import { jsPDF } from 'jspdf';
import { Scheme } from '../types';

/**
 * Generates and downloads a comprehensive, professionally styled PDF dossier for a government scheme.
 */
export function exportSchemeToPDF(scheme: Scheme): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth ? doc.internal.pageSize.getWidth() : 210;
  const pageHeight = doc.internal.pageSize.getHeight ? doc.internal.pageSize.getHeight() : 297;
  const margin = 16;
  const contentWidth = pageWidth - margin * 2; // 178mm
  let y = margin;

  const checkPageBreak = (neededHeight: number) => {
    if (y + neededHeight > pageHeight - 20) {
      doc.addPage();
      y = margin;
      drawHeaderBanner(false);
    }
  };

  // Header Banner drawing helper
  const drawHeaderBanner = (isFirstPage: boolean) => {
    // Top decorative bar
    doc.setFillColor(15, 23, 42); // slate-900
    doc.rect(margin, y, contentWidth, isFirstPage ? 22 : 12, 'F');

    // Accent line
    doc.setFillColor(6, 182, 212); // cyan-500
    doc.rect(margin, y + (isFirstPage ? 21 : 11), contentWidth, 1, 'F');

    // Text inside header
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(isFirstPage ? 11 : 9);
    doc.text(
      'GOVERNMENT CITIZEN WELFARE & STATUTORY SCHEME DOSSIER',
      margin + 4,
      y + (isFirstPage ? 8 : 7)
    );

    if (isFirstPage) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184); // slate-400
      doc.text(
        'Verified Statutory Overview & Guidance · AI Government Assistant India',
        margin + 4,
        y + 15
      );
    }

    y += (isFirstPage ? 28 : 16);
  };

  // Draw initial page header
  drawHeaderBanner(true);

  // Scheme Title & Ministry Block
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  const titleLines = doc.splitTextToSize(scheme.name, contentWidth);
  doc.text(titleLines, margin, y);
  y += titleLines.length * 6.5 + 2;

  // Ministry & Level Subheader
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  const levelText = scheme.level === 'State' 
    ? `STATE LEVEL (${scheme.applicableState || 'Designated States'})` 
    : 'CENTRAL GOVERNMENT LEVEL';
  doc.text(`${levelText}  |  CATEGORY: ${scheme.category.toUpperCase()}  |  FUNDING: ${scheme.fundingType.toUpperCase()}`, margin, y);
  y += 5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text(`Ministry / Dept: ${scheme.ministry} · ${scheme.department}`, margin, y);
  y += 6;

  // Horizontal separator
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, y, margin + contentWidth, y);
  y += 5;

  // Overview / Short Description Box
  checkPageBreak(25);
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  const descLines = doc.splitTextToSize(scheme.shortDescription, contentWidth - 8);
  const boxHeight = descLines.length * 4.5 + 8;
  doc.roundedRect(margin, y, contentWidth, boxHeight, 2, 2, 'FD');
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(30, 41, 59);
  doc.text(descLines, margin + 4, y + 6);
  y += boxHeight + 6;

  // Section 1: Key Benefits
  checkPageBreak(20);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  doc.text('1. Key Financial & Welfare Benefits', margin, y);
  y += 5;

  scheme.benefits.forEach((benefit) => {
    const bLines = doc.splitTextToSize(`• ${benefit}`, contentWidth - 4);
    checkPageBreak(bLines.length * 4.5 + 2);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(51, 65, 85);
    doc.text(bLines, margin + 2, y);
    y += bLines.length * 4.5 + 1.5;
  });
  y += 4;

  // Section 2: Eligibility Criteria
  checkPageBreak(25);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  doc.text('2. Published Eligibility Criteria', margin, y);
  y += 5;

  // Summary
  const eligSummaryLines = doc.splitTextToSize(`Summary: ${scheme.eligibilityCriteria.summary}`, contentWidth - 4);
  checkPageBreak(eligSummaryLines.length * 4.5 + 2);
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text(eligSummaryLines, margin + 2, y);
  y += eligSummaryLines.length * 4.5 + 3;

  // Specific Criteria Bullet points
  const critList: string[] = [];
  if (scheme.eligibilityCriteria.ageMin !== undefined || scheme.eligibilityCriteria.ageMax !== undefined) {
    const minAge = scheme.eligibilityCriteria.ageMin ?? 'Any';
    const maxAge = scheme.eligibilityCriteria.ageMax ?? 'No upper limit';
    critList.push(`Age Requirement: ${minAge} to ${maxAge} years`);
  }
  if (scheme.eligibilityCriteria.gender && scheme.eligibilityCriteria.gender !== 'All') {
    critList.push(`Target Gender: ${scheme.eligibilityCriteria.gender}`);
  }
  if (scheme.eligibilityCriteria.incomeLimitAnnual) {
    critList.push(`Family Income Ceiling: Under INR ${(scheme.eligibilityCriteria.incomeLimitAnnual / 100000).toFixed(1)} Lakh per annum`);
  }
  if (scheme.eligibilityCriteria.casteCategories && scheme.eligibilityCriteria.casteCategories.length > 0) {
    critList.push(`Applicable Social Categories: ${scheme.eligibilityCriteria.casteCategories.join(', ')}`);
  }
  if (scheme.eligibilityCriteria.occupations && scheme.eligibilityCriteria.occupations.length > 0) {
    critList.push(`Target Occupation / Sector: ${scheme.eligibilityCriteria.occupations.join(', ')}`);
  }
  if (scheme.eligibilityCriteria.educationLevel && scheme.eligibilityCriteria.educationLevel.length > 0) {
    critList.push(`Education Level: ${scheme.eligibilityCriteria.educationLevel.join(', ')}`);
  }

  critList.forEach((crit) => {
    const cLines = doc.splitTextToSize(`• ${crit}`, contentWidth - 4);
    checkPageBreak(cLines.length * 4 + 2);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(51, 65, 85);
    doc.text(cLines, margin + 2, y);
    y += cLines.length * 4 + 1.5;
  });
  y += 4;

  // Section 3: Required Documents
  checkPageBreak(25);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  doc.text('3. Required Documents Checklist', margin, y);
  y += 5;

  scheme.requiredDocuments.forEach((docName) => {
    const dLines = doc.splitTextToSize(`[  ]  ${docName}`, contentWidth - 4);
    checkPageBreak(dLines.length * 4.5 + 2);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(51, 65, 85);
    doc.text(dLines, margin + 2, y);
    y += dLines.length * 4.5 + 1.5;
  });
  y += 4;

  // Section 4: Step-by-Step Official Application Process
  checkPageBreak(25);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  doc.text('4. Official Application Process & Procedure', margin, y);
  y += 5;

  scheme.applicationProcess.forEach((step) => {
    const stepHeading = `Step ${step.step}: ${step.title}`;
    const descLines = doc.splitTextToSize(step.description, contentWidth - 8);
    const needed = (descLines.length * 4) + 10;
    checkPageBreak(needed);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(15, 23, 42);
    doc.text(stepHeading, margin + 2, y);
    y += 4.5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    doc.text(descLines, margin + 4, y);
    y += descLines.length * 4 + 3;
  });
  y += 4;

  // Section 5: Official Government Source & Verification Details
  checkPageBreak(32);
  doc.setFillColor(240, 253, 250); // teal-50
  doc.setDrawColor(45, 212, 191); // teal-400
  doc.roundedRect(margin, y, contentWidth, 24, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(15, 118, 110); // teal-700
  doc.text('Verified Government Source Portal:', margin + 4, y + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(51, 65, 85);
  doc.text(`Portal: ${scheme.officialSource.title} (${scheme.officialSource.domain})`, margin + 4, y + 11);
  doc.text(`Official Application URL: ${scheme.officialSource.url}`, margin + 4, y + 16);
  doc.text(`Verification Date: ${scheme.officialSource.lastVerifiedDate}  |  Method: ${scheme.officialSource.verificationMethod}`, margin + 4, y + 21);
  y += 30;

  // Legal Disclaimer Box at bottom of document
  checkPageBreak(18);
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(7.5);
  doc.setTextColor(148, 163, 184);
  const disclaimer =
    'Disclaimer: AI Government Assistant is an independent civic information platform. Schemes and guidelines are subject to revision by respective ministries. Always complete and verify your application directly on the official government website.';
  const discLines = doc.splitTextToSize(disclaimer, contentWidth);
  doc.text(discLines, margin, y);

  // Add page numbers and footers across all generated pages
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);

    // Generation timestamp & page number
    const timestamp = new Date().toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
    doc.text(`Generated on ${timestamp} · AI Government Assistant India`, margin, pageHeight - 8);
    doc.text(`Page ${i} of ${totalPages}`, pageWidth - margin - 20, pageHeight - 8);
  }

  // Sanitize filename
  const safeTitle = scheme.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40);

  doc.save(`${safeTitle}_scheme_details.pdf`);
}
