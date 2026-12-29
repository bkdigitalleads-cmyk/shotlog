/**
 * Getting the report and the CSV out: the PDF through expo-print (the
 * engine's PDF path), the CSV as a file. Both are made on the phone and go
 * only where the person sends them. Pro only; the screens check first.
 */
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { nameForShare, writeShareFile } from './files';
import { entriesCsv, exportName, reportHtml, ReportModel } from './report';
import type { FeelingEntry, Shot, Weight } from './model';

/** The page margins in points: 16 mm and 14 mm. The iPhone ignores margins set in the CSS. */
const PDF_MARGINS = { top: 45, right: 40, bottom: 45, left: 40 };

/** Prints the report to a PDF and opens the share sheet for it (Mail, Messages, Files, AirDrop). */
export async function shareReport(model: ReportModel): Promise<void> {
  const printed = await Print.printToFileAsync({ html: reportHtml(model), margins: PDF_MARGINS });
  const name = exportName('report', Date.now());
  const uri = nameForShare(printed.uri, `${name}.pdf`);
  if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: name });
}

/** The system print sheet, straight to a printer or a PDF. */
export async function printReport(model: ReportModel): Promise<void> {
  await Print.printAsync({ html: reportHtml(model), margins: PDF_MARGINS });
}

/** Every shot, weight and side effect as a CSV file, through the share sheet. */
export async function shareCsv(input: { shots: Shot[]; weights: Weight[]; feelings: FeelingEntry[] }): Promise<void> {
  const name = exportName('entries', Date.now());
  const uri = writeShareFile(`${name}.csv`, entriesCsv(input));
  if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri, { mimeType: 'text/csv', UTI: 'public.comma-separated-values-text', dialogTitle: name });
}
