(function (root) {
  function unduh(blob, nama) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nama; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }

  function pdf(pages, nama) {
    if (root.jspdf && root.jspdf.jsPDF) {
      const d = new root.jspdf.jsPDF({ format: 'a4' });
      pages.forEach((p, i) => { if (i) d.addPage(); d.addImage(p.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, 210, 297); });
      d.save(nama + '.pdf');
      return;
    }
    pdfMinim(pages, nama);
  }

  async function excel(S, rows, pages, nama) {
    if (!root.ExcelJS) {
      const data = root.Xl.dataExcel(S, rows);
      const xmlEsc = v => String(v == null ? '' : (v && typeof v === 'object' ? (v.v ?? '') : v)).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
      const sheets = data.sheets.map(sh => `<Worksheet ss:Name="${xmlEsc(sh.nama)}"><Table>${sh.baris.map(r => `<Row>${r.map(c => `<Cell><Data ss:Type="${typeof (c && typeof c === 'object' ? c.v : c) === 'number' ? 'Number' : 'String'}">${xmlEsc(c)}</Data></Cell>`).join('')}</Row>`).join('')}</Table></Worksheet>`).join('');
      const xml = `<?xml version="1.0"?><?mso-application progid="Excel.Sheet"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">${sheets}</Workbook>`;
      unduh(new Blob([xml], { type: 'application/vnd.ms-excel' }), nama + '.xls');
      return;
    }
    const wb = new root.ExcelJS.Workbook(), data = root.Xl.dataExcel(S, rows), tipis = { style: 'thin' };
    data.sheets.forEach(sh => {
      const ws = wb.addWorksheet(sh.nama);
      sh.baris.forEach(r => ws.addRow(r.map(c => (c && typeof c === 'object' ? { formula: c.f, result: c.v } : c))));
      sh.lebar.forEach((w, i) => { ws.getColumn(i + 1).width = w; });
      ws.eachRow((row, n) => row.eachCell({ includeEmpty: true }, c => {
        c.font = { name: 'Arial', bold: n <= sh.tajuk, color: { argb: 'FF000000' } };
        c.border = { top: tipis, bottom: tipis, left: tipis, right: tipis };
        c.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
        const v = c.value, num = typeof v === 'number' ? v : v && v.formula ? v.result : null;
        if (typeof num === 'number') c.numFmt = typeof v === 'number' && Number.isInteger(v) ? '0' : '0.00';
      }));
      ws.pageSetup = { paperSize: 9, orientation: 'landscape', fitToPage: true, fitToWidth: 1, fitToHeight: 0 };
      if (sh.tajuk) ws.views = [{ state: 'frozen', ySplit: sh.tajuk }];
    });
    const g = wb.addWorksheet('Gambar Log');
    pages.forEach((p, i) => {
      g.addImage(wb.addImage({ base64: p.toDataURL('image/png'), extension: 'png' }), { tl: { col: 0, row: i * 52 }, ext: { width: 680, height: 962 } });
      if (i) g.getRow(i * 52).addPageBreak();
    });
    g.pageSetup = { paperSize: 9, fitToPage: true, fitToWidth: 1, fitToHeight: 0 };
    unduh(new Blob([await wb.xlsx.writeBuffer()], { type: 'application/octet-stream' }), nama + '.xlsx');
  }

  function pdfMinim(pages, nama) {
    const enc = new TextEncoder();
    const chunks = [enc.encode('%PDF-1.4\n')];
    let offset = chunks[0].length;
    const offsets = {};
    const push = bytes => { chunks.push(bytes); offset += bytes.length; };
    const text = s => enc.encode(s);
    const pageRefs = pages.map((_, i) => `${3 + i * 3} 0 R`).join(' ');
    const object = (n, body, binary) => {
      offsets[n] = offset;
      push(text(`${n} 0 obj\n${body}`));
      if (binary) push(binary);
      push(text(binary ? '\nendstream\nendobj\n' : '\nendobj\n'));
    };
    object(1, '<< /Type /Catalog /Pages 2 0 R >>');
    object(2, `<< /Type /Pages /Kids [${pageRefs}] /Count ${pages.length} >>`);
    pages.forEach((p, i) => {
      const pageId = 3 + i * 3, imageId = pageId + 1, contentId = pageId + 2;
      object(pageId, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im${i + 1} ${imageId} 0 R >> >> /Contents ${contentId} 0 R >>`);
      const raw = atob(p.toDataURL('image/jpeg', 0.92).split(',')[1]);
      const jpg = new Uint8Array(raw.length);
      for (let j = 0; j < raw.length; j++) jpg[j] = raw.charCodeAt(j);
      object(imageId, `<< /Type /XObject /Subtype /Image /Width 2000 /Height 2828 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`, jpg);
      const content = `q\n595 0 0 842 0 0 cm\n/Im${i + 1} Do\nQ\n`;
      object(contentId, `<< /Length ${enc.encode(content).length} >>\nstream\n${content}endstream`);
    });
    const xrefOffset = offset;
    const maxId = 2 + pages.length * 3;
    let xref = `xref\n0 ${maxId + 1}\n0000000000 65535 f \n`;
    for (let n = 1; n <= maxId; n++) xref += `${String(offsets[n] || 0).padStart(10, '0')} 00000 n \n`;
    chunks.push(text(xref));
    chunks.push(text(`trailer\n<< /Size ${maxId + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`));
    unduh(new Blob(chunks, { type: 'application/pdf' }), nama + '.pdf');
  }

  root.Ekspor = { pdf, excel };
})(globalThis);
