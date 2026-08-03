import jsPDF from "jspdf";
import html2canvas from "html2canvas";

/**
 * Captures a DOM element as a canvas and saves it as a PDF.
 *
 * @param {HTMLElement} element - The DOM node to capture.
 * @param {string}      filename - Output filename (without .pdf).
 * @param {{ onStart?: () => void, onDone?: () => void }} callbacks
 */
export async function exportElementAsPdf(element, filename = "report", { onStart, onDone } = {}) {
  if (!element) return;
  onStart?.();

  try {
    // Capture the full scrollable content of the element
    const canvas = await html2canvas(element, {
      scale: 2,           // 2× for crisp text / retina quality
      useCORS: true,
      logging: false,
      backgroundColor: "#f5f0e8",
      windowWidth: element.scrollWidth,
      windowHeight: element.scrollHeight,
    });

    const imgData = canvas.toDataURL("image/png");

    // A4 portrait in mm
    const PAGE_W = 210;
    const PAGE_H = 297;
    const MARGIN = 10;

    const usableW = PAGE_W - MARGIN * 2;
    const imgW    = canvas.width;
    const imgH    = canvas.height;

    // Scale image to fit usable page width, keeping aspect ratio
    const ratio       = usableW / imgW;
    const scaledH     = imgH * ratio;           // height in mm of the full capture
    const mmPerPx     = ratio;                  // mm per pixel (at scale-2 canvas)

    const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

    const usableH     = PAGE_H - MARGIN * 2;
    let   srcY        = 0;                      // pixel offset in canvas
    let   pageIndex   = 0;

    while (srcY < imgH) {
      if (pageIndex > 0) pdf.addPage();

      // How many source pixels fit on one page?
      const srcPageH = Math.min(usableH / mmPerPx, imgH - srcY);

      // Crop just this slice from the canvas
      const sliceCanvas   = document.createElement("canvas");
      sliceCanvas.width   = imgW;
      sliceCanvas.height  = Math.ceil(srcPageH);
      const ctx           = sliceCanvas.getContext("2d");
      ctx.drawImage(canvas, 0, srcY, imgW, Math.ceil(srcPageH), 0, 0, imgW, Math.ceil(srcPageH));

      const sliceData    = sliceCanvas.toDataURL("image/png");
      const sliceHeightMm = srcPageH * mmPerPx;

      pdf.addImage(sliceData, "PNG", MARGIN, MARGIN, usableW, sliceHeightMm);

      srcY      += Math.ceil(srcPageH);
      pageIndex += 1;
    }

    pdf.save(`${filename}.pdf`);
  } finally {
    onDone?.();
  }
}
