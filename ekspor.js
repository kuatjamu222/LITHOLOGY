(function (root) {
  function unduh(blob, nama) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nama; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }

  function pdf(pages, nama) {
    const d = new root.jspdf.jsPDF({ format: 'a4' });
    pages.forEach((p, i) => { if (i) d.addPage(); d.addImage(p.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, 210, 297); });
    d.save(nama + '.pdf');
  }

  async function excel(S, rows, pages, nama) {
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

  root.Ekspor = { pdf, excel };
})(globalThis);
