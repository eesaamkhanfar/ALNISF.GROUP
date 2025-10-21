/**
 * Export utilities for PDF, Excel, and CSV
 * Note: These are client-side exports. For large datasets, consider server-side export endpoints.
 */

import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { AmiriRegularBase64 } from '@/fonts/Amiri-Regular';
import arabicReshaper from 'arabic-reshaper';

export interface ExportColumn {
    header: string;
    key: string;
    width?: number;
}

export interface ExportOptions {
    filename: string;
    title?: string;
    columns: ExportColumn[];
    data: any[];
    orientation?: 'portrait' | 'landscape';
}

/**
 * Export data to PDF
 * Fully supports Arabic text with Amiri font
 */
export const exportToPDF = ({
    filename,
    title,
    columns,
    data,
    orientation = 'landscape',
}: ExportOptions) => {
    // Check if content contains Arabic characters
    const hasArabic = (text: string) => /[\u0600-\u06FF]/.test(text);
    const containsArabic =
        (title && hasArabic(title)) ||
        columns.some(col => hasArabic(col.header)) ||
        data.some(item =>
            columns.some(col => {
                const value = item[col.key];
                return value && typeof value === 'string' && hasArabic(value);
            })
        );

    // Helper function to reshape and reverse Arabic text
    const processArabicText = (text: string): string => {
        if (!text || !hasArabic(text)) return text;

        try {
            // Reshape Arabic characters to their correct connected forms
            const reshaped = arabicReshaper(text);
            // Reverse the text for RTL display
            return reshaped.split('').reverse().join('');
        } catch (error) {
            console.error('Error processing Arabic text:', error);
            return text;
        }
    };

    // Initialize jsPDF
    const doc = new jsPDF({
        orientation,
        unit: 'mm',
        format: 'a4',
        putOnlyUsedFonts: true,
        floatPrecision: 16
    });

    // Add Amiri font if Arabic content detected
    if (containsArabic) {
        doc.addFileToVFS('Amiri-Regular.ttf', AmiriRegularBase64);
        doc.addFont('Amiri-Regular.ttf', 'Amiri', 'normal');
        doc.setFont('Amiri');
    }

    // Add title
    if (title) {
        doc.setFontSize(16);
        if (containsArabic) {
            // Process and align Arabic title
            const processedTitle = processArabicText(title);
            const pageWidth = doc.internal.pageSize.getWidth();
            doc.text(processedTitle, pageWidth - 14, 15, { align: 'right' });
        } else {
            doc.text(title, 14, 15);
        }
    }

    // Prepare table data with Arabic processing
    const tableColumns = columns.map((col) =>
        containsArabic ? processArabicText(col.header) : col.header
    );

    const tableRows = data.map((item) =>
        columns.map((col) => {
            const value = item[col.key];
            if (value === null || value === undefined) return '-';
            if (typeof value === 'boolean') return value ? 'Yes' : 'No';
            if (typeof value === 'object') return JSON.stringify(value);

            const stringValue = String(value);
            return containsArabic && hasArabic(stringValue)
                ? processArabicText(stringValue)
                : stringValue;
        })
    );

    // Generate table with proper font and alignment
    autoTable(doc, {
        head: [tableColumns],
        body: tableRows,
        startY: title ? 25 : 10,
        styles: {
            fontSize: 8,
            cellPadding: 2,
            font: containsArabic ? 'Amiri' : 'helvetica',
            halign: containsArabic ? 'right' : 'left',
            lineColor: [200, 200, 200],
            lineWidth: 0.1,
        },
        headStyles: {
            fillColor: [0, 158, 247], // Metronic primary color
            textColor: 255,
            font: containsArabic ? 'Amiri' : 'helvetica',
            fontStyle: 'normal', // Bold doesn't work with custom fonts
            halign: containsArabic ? 'right' : 'left',
        },
        bodyStyles: {
            font: containsArabic ? 'Amiri' : 'helvetica',
        },
        alternateRowStyles: {
            fillColor: [245, 248, 250],
        },
    });

    // Save the PDF
    doc.save(`${filename}.pdf`);
};

/**
 * Export data to Excel (XLSX)
 * Fully supports Arabic/RTL text with proper UTF-8 encoding
 */
export const exportToExcel = ({ filename, title, columns, data }: ExportOptions) => {
    // Prepare worksheet data
    const worksheetData: any[][] = [];

    // Add title row if provided
    if (title) {
        worksheetData.push([title]);
        worksheetData.push([]); // Empty row
    }

    // Add headers
    worksheetData.push(columns.map((col) => col.header));

    // Add data rows
    data.forEach((item) => {
        const row = columns.map((col) => {
            const value = item[col.key];
            if (value === null || value === undefined) return '-';
            if (typeof value === 'boolean') return value ? 'Yes' : 'No';
            if (typeof value === 'object') return JSON.stringify(value);
            return value;
        });
        worksheetData.push(row);
    });

    // Create workbook and worksheet
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(worksheetData);

    // Set column widths
    const colWidths = columns.map((col) => ({ wch: col.width || 15 }));
    ws['!cols'] = colWidths;

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(wb, ws, 'Data');

    // Save the file
    XLSX.writeFile(wb, `${filename}.xlsx`);
};

/**
 * Export data to CSV
 * Fully supports Arabic/RTL text with UTF-8 BOM encoding
 */
export const exportToCSV = ({ filename, columns, data }: ExportOptions) => {
    // Prepare CSV content
    const headers = columns.map((col) => col.header).join(',');

    const rows = data.map((item) => {
        return columns
            .map((col) => {
                const value = item[col.key];
                if (value === null || value === undefined) return '';
                if (typeof value === 'boolean') return value ? 'Yes' : 'No';
                if (typeof value === 'object') return JSON.stringify(value);

                // Escape values containing commas, quotes, or newlines
                const stringValue = String(value);
                if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
                    return `"${stringValue.replace(/"/g, '""')}"`;
                }
                return stringValue;
            })
            .join(',');
    });

    const csvContent = [headers, ...rows].join('\n');

    // Add UTF-8 BOM for proper Arabic/Unicode display in Excel
    const BOM = '\uFEFF';
    const csvWithBOM = BOM + csvContent;

    // Create blob with UTF-8 encoding
    const blob = new Blob([csvWithBOM], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.csv`);
    link.style.visibility = 'hidden';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};
