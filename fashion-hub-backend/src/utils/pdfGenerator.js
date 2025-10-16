const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

// Generate invoice PDF for an order
exports.generateInvoicePDF = async (order, user) => {
  return new Promise((resolve, reject) => {
    try {
  const doc = new PDFDocument({ margin: 50, size: 'A4' });
      const fileName = `invoice_${order._id}.pdf`;
      const filePath = path.join(__dirname, '../../uploads/', fileName);

      // Pipe PDF to file
      doc.pipe(fs.createWriteStream(filePath));

      // Header
      doc.font('Helvetica-Bold').fontSize(20).text('Order Items', { align: 'center' });
      doc.moveDown(1.5);

      // Order Items Card
      const cardX = doc.page.margins.left;
      const cardY = doc.y;
      const cardWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right;
      const cardHeight = 50;
      doc.roundedRect(cardX, cardY, cardWidth, cardHeight, 10).fill('#fafafa');
      doc.fillColor('#222');
      doc.font('Helvetica-Bold').fontSize(13).text(order.orderItems[0]?.name || '', cardX + 20, cardY + 15);
      doc.font('Helvetica').fontSize(10).text(`Size: ${order.orderItems[0]?.size || '-'} • Qty: ${order.orderItems[0]?.quantity || 1}`, cardX + 20, cardY + 32);
      doc.font('Helvetica-Bold').fontSize(15).text(`$${order.orderItems[0]?.price?.toFixed(2) || '0.00'}`, cardX + cardWidth - 80, cardY + 20, { align: 'right', width: 60 });
      doc.moveDown(3.5);

      // Shipping Address & Payment Info Cards (side by side)
      const infoCardY = doc.y;
      const infoCardWidth = (cardWidth - 20) / 2;
      const infoCardHeight = 120;
      // Shipping Address
      doc.roundedRect(cardX, infoCardY, infoCardWidth, infoCardHeight, 10).fill('#fafafa');
      doc.fillColor('#222');
      doc.font('Helvetica-Bold').fontSize(15).text('Shipping Address', cardX + 10, infoCardY + 12);
      doc.font('Helvetica').fontSize(11).text(order.shippingAddress.name, cardX + 10, infoCardY + 35);
      doc.text(order.shippingAddress.street, cardX + 10, doc.y);
      doc.text(`${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.zipCode}`, cardX + 10, doc.y);
      doc.text(order.shippingAddress.country, cardX + 10, doc.y);
      doc.text(`Phone: ${order.shippingAddress.phone}`, cardX + 10, doc.y);
      doc.text(`Email: ${order.shippingAddress.email}`, cardX + 10, doc.y);

      // Payment Info
      doc.roundedRect(cardX + infoCardWidth + 20, infoCardY, infoCardWidth, infoCardHeight, 10).fill('#fafafa');
      doc.fillColor('#222');
      doc.font('Helvetica-Bold').fontSize(15).text('Payment Information', cardX + infoCardWidth + 30, infoCardY + 12);
      doc.font('Helvetica').fontSize(11).text('Payment Method:', cardX + infoCardWidth + 30, infoCardY + 40);
      doc.font('Helvetica').fontSize(11).fillColor('#0074d9').text(order.paymentMethod?.toUpperCase() || '-', cardX + infoCardWidth + 130, infoCardY + 40);
      doc.font('Helvetica').fontSize(11).fillColor('#222').text('Payment Status:', cardX + infoCardWidth + 30, infoCardY + 60);
      doc.font('Helvetica').fontSize(11).fillColor(order.isPaid ? '#2ecc40' : '#ff4136').text(order.isPaid ? 'Paid' : 'Pending', cardX + infoCardWidth + 130, infoCardY + 60);
      doc.fillColor('#222');
      doc.moveDown(7.5);

      // Order Summary Card
      const summaryCardY = doc.y;
      doc.roundedRect(cardX, summaryCardY, cardWidth, 100, 10).fill('#fafafa');
      doc.fillColor('#222');
      doc.font('Helvetica-Bold').fontSize(15).text('Order Summary', cardX + 10, summaryCardY + 12);
      doc.font('Helvetica').fontSize(12).text('Subtotal:', cardX + 20, summaryCardY + 40);
      doc.text(`$${order.itemsPrice?.toFixed(2) || '0.00'}`, cardX + cardWidth - 80, summaryCardY + 40, { align: 'right', width: 60 });
      doc.font('Helvetica').fontSize(12).text('Shipping Fee:', cardX + 20, summaryCardY + 60);
      doc.text(`$${order.shippingFee?.toFixed(2) || '0.00'}`, cardX + cardWidth - 80, summaryCardY + 60, { align: 'right', width: 60 });
      doc.moveTo(cardX + 20, summaryCardY + 80).lineTo(cardX + cardWidth - 20, summaryCardY + 80).stroke('#bbb');
      doc.font('Helvetica-Bold').fontSize(15).text('Total:', cardX + 20, summaryCardY + 85);
      doc.text(`$${order.totalPrice?.toFixed(2) || '0.00'}`, cardX + cardWidth - 80, summaryCardY + 85, { align: 'right', width: 60 });
      doc.moveDown(5);

      // Customer information
      doc.fontSize(14).text('Bill To:');
      doc.fontSize(10).text(order.shippingAddress.name);
      doc.text(order.shippingAddress.email);
      doc.text(order.shippingAddress.phone);
      doc.text(order.shippingAddress.street);
      doc.text(`${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.zipCode}`);
      doc.text(order.shippingAddress.country);
      doc.moveDown();

  // Table header (styled)
  const tableStartY = doc.y + 10;
  doc.rect(doc.page.margins.left - 2, tableStartY - 6, doc.page.width - doc.page.margins.left - doc.page.margins.right + 4, 22).fill('#0d1b2a');
  doc.fillColor('#ffffff');
  doc.font('Helvetica-Bold').fontSize(11).text('Item', doc.page.margins.left, tableStartY, { width: 240 });
  doc.text('Qty', 300, tableStartY);
  doc.text('Size', 350, tableStartY);
  doc.text('Price', 420, tableStartY, { width: 60, align: 'right' });
  doc.text('Total', doc.page.width - doc.page.margins.right - 10, tableStartY, { align: 'right' });
  doc.moveDown(1.6);
  doc.fillColor('#000000');

      // Order items (with subtle row separation)
      doc.font('Helvetica').fontSize(10);
      order.orderItems.forEach((item, index) => {
        const rowY = doc.y;
        if (index % 2 === 0) {
          // light background for even rows
          doc.rect(doc.page.margins.left - 2, rowY - 2, doc.page.width - doc.page.margins.left - doc.page.margins.right + 4, 18).fill('#fbfbfb');
          doc.fillColor('#000000');
        }
        doc.text(item.name, doc.page.margins.left, rowY, { width: 240 });
        doc.text(item.quantity.toString(), 300, rowY);
        doc.text(item.size || '-', 350, rowY);
        doc.text(`${item.price.toFixed(2)}`, 420, rowY, { width: 60, align: 'right' });
        doc.text(`${(item.price * item.quantity).toFixed(2)}`, doc.page.width - doc.page.margins.right - 10, rowY, { align: 'right' });
        doc.moveDown();
        doc.fillColor('#000000');
      });

  doc.moveDown();
  doc.strokeColor('#e0e0e0').lineWidth(1).moveTo(doc.page.margins.left - 2, doc.y).lineTo(doc.page.width - doc.page.margins.right + 2, doc.y).stroke().strokeColor('#000000');
  doc.moveDown();

      // Summary
  doc.fontSize(10);
  doc.text('Subtotal:', doc.page.width - doc.page.margins.right - 140, doc.y);
  doc.text(`${order.itemsPrice.toFixed(2)}`, doc.page.width - doc.page.margins.right - 10, doc.y, { align: 'right' });
      doc.moveDown(0.5);

  doc.text('Shipping Fee:', doc.page.width - doc.page.margins.right - 140, doc.y);
  doc.text(`${order.shippingFee.toFixed(2)}`, doc.page.width - doc.page.margins.right - 10, doc.y, { align: 'right' });
      doc.moveDown(0.5);

      if (order.loyaltyDiscount > 0) {
        doc.text('Loyalty Discount:', 400, doc.y);
        doc.text(`-${order.loyaltyDiscount.toFixed(2)}`, 480, doc.y);
        doc.moveDown(0.5);
      }

  // Highlighted totals box
  const totalsBoxWidth = 220;
  const totalsBoxHeight = 60;
  const totalsX = doc.page.width - doc.page.margins.right - totalsBoxWidth;
  const totalsY = doc.y + 10;
  doc.roundedRect(totalsX, totalsY, totalsBoxWidth, totalsBoxHeight, 8).fill('#0d1b2a');
  doc.fillColor('#ffffff');
  doc.font('Helvetica').fontSize(10).text('Subtotal', totalsX + 12, totalsY + 10);
  doc.text(`${order.itemsPrice.toFixed(2)}`, totalsX + totalsBoxWidth - 12, totalsY + 10, { align: 'right' });
  doc.font('Helvetica-Bold').fontSize(14).text('Total', totalsX + 12, totalsY + 30);
  doc.text(`${order.totalPrice.toFixed(2)}`, totalsX + totalsBoxWidth - 12, totalsY + 30, { align: 'right' });
  doc.fillColor('#000000');
  doc.moveDown();

      // Payment information
      doc.fontSize(10);
      doc.text(`Payment Method: ${order.paymentMethod.toUpperCase()}`);
      doc.text(`Payment Status: ${order.isPaid ? 'Paid' : 'Pending'}`);
      
      if (order.isPaid && order.paidAt) {
        doc.text(`Payment Date: ${new Date(order.paidAt).toLocaleDateString()}`);
      }

      // Footer
      doc.moveDown(2);
      doc.fontSize(8).fillColor('#555555').text('Thank you for shopping with Fashion Hub!', { align: 'center' });
      doc.text('For any queries, contact us at support@fashionhub.com', { align: 'center' });
      doc.fillColor('#000000');

      doc.end();

      doc.on('finish', () => {
        resolve(filePath);
      });

      doc.on('error', (err) => {
        reject(err);
      });
    } catch (error) {
      reject(error);
    }
  });
};

// Stream invoice PDF directly to response (no temp file)
exports.generateInvoicePDFStream = (order, user, res) => {
  const doc = new PDFDocument({ margin: 50, size: 'A4' });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=invoice_${order._id}.pdf`);
  doc.pipe(res);

  try {
    // Attractive header with dark band and logo on the top-right
    const headerHeight = 110;
    doc.save();
    doc.rect(0, 0, doc.page.width, headerHeight).fill('#0d1b2a');
    doc.fillColor('#ffffff');
    doc.font('Helvetica-Bold').fontSize(20).text('Fashion Hub', 50, 30);
    doc.font('Helvetica').fontSize(9).text('Beautiful clothes · Fast delivery', 50, 55);
    try {
      const logoPath = path.join(__dirname, '../../fashion-hub-frontend/public/images/logo.png');
      const logoWidth = 90;
      const logoX = doc.page.width - doc.page.margins.right - logoWidth;
      const logoY = 15;
      if (fs.existsSync(logoPath)) {
        doc.image(logoPath, logoX, logoY, { width: logoWidth });
      }
    } catch (_) {}
    doc.moveTo(doc.page.margins.left, headerHeight - 10).lineTo(doc.page.width - doc.page.margins.right, headerHeight - 10).lineWidth(2).stroke('#f4a261');
    doc.restore();
    doc.moveDown(5);

    doc.fontSize(12).text(`Invoice #: ${order._id}`);
    doc.text(`Date: ${new Date(order.createdAt).toLocaleDateString()}`);
    doc.text(`Order Status: ${order.orderStatus}`);
    doc.moveDown();

    doc.fontSize(14).text('Bill To:');
    doc.fontSize(10).text(order.shippingAddress.name);
    doc.text(order.shippingAddress.email);
    doc.text(order.shippingAddress.phone);
    doc.text(order.shippingAddress.street);
    doc.text(`${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.zipCode}`);
    doc.text(order.shippingAddress.country);
    doc.moveDown();

    // Items table header (styled)
    const tableStartY = doc.y + 10;
    doc.rect(doc.page.margins.left - 2, tableStartY - 6, doc.page.width - doc.page.margins.left - doc.page.margins.right + 4, 22).fill('#0d1b2a');
    doc.fillColor('#ffffff');
    doc.font('Helvetica-Bold').fontSize(11).text('Item', doc.page.margins.left, tableStartY, { width: 240 });
    doc.text('Qty', 300, tableStartY);
    doc.text('Size', 350, tableStartY);
    doc.text('Price', 420, tableStartY, { width: 60, align: 'right' });
    doc.text('Total', doc.page.width - doc.page.margins.right - 10, tableStartY, { align: 'right' });
    doc.moveDown(1.6);

    doc.font('Helvetica').fontSize(10);
    order.orderItems.forEach((item, index) => {
      const rowY = doc.y;
      if (index % 2 === 0) {
        doc.rect(doc.page.margins.left - 2, rowY - 2, doc.page.width - doc.page.margins.left - doc.page.margins.right + 4, 18).fill('#fbfbfb');
        doc.fillColor('#000000');
      }
      doc.text(item.name, doc.page.margins.left, rowY, { width: 240 });
      doc.text(item.quantity.toString(), 300, rowY);
      doc.text(item.size || '-', 350, rowY);
      doc.text(`${item.price.toFixed(2)}`, 420, rowY, { width: 60, align: 'right' });
      doc.text(`${(item.price * item.quantity).toFixed(2)}`, doc.page.width - doc.page.margins.right - 10, rowY, { align: 'right' });
      doc.moveDown();
      doc.fillColor('#000000');
    });

    doc.moveDown();
    doc.strokeColor('#0d1b2a').lineWidth(1).moveTo(50, doc.y).lineTo(550, doc.y).stroke().strokeColor('#000000');
    doc.moveDown();

    // Highlighted totals box for stream PDF
    const totalsBoxWidth = 220;
    const totalsBoxHeight = 60;
    const totalsX = doc.page.width - doc.page.margins.right - totalsBoxWidth;
    const totalsY = doc.y + 10;
    doc.roundedRect(totalsX, totalsY, totalsBoxWidth, totalsBoxHeight, 8).fill('#0d1b2a');
    doc.fillColor('#ffffff');
    doc.font('Helvetica').fontSize(10).text('Subtotal', totalsX + 12, totalsY + 10);
    doc.text(`${order.itemsPrice.toFixed(2)}`, totalsX + totalsBoxWidth - 12, totalsY + 10, { align: 'right' });
    doc.font('Helvetica-Bold').fontSize(14).text('Total', totalsX + 12, totalsY + 30);
    doc.text(`${order.totalPrice.toFixed(2)}`, totalsX + totalsBoxWidth - 12, totalsY + 30, { align: 'right' });
    doc.fillColor('#000000');
    doc.moveDown();

    doc.fontSize(10);
    doc.text(`Payment Method: ${order.paymentMethod.toUpperCase()}`);
    doc.text(`Payment Status: ${order.isPaid ? 'Paid' : 'Pending'}`);
    if (order.isPaid && order.paidAt) {
      doc.text(`Payment Date: ${new Date(order.paidAt).toLocaleDateString()}`);
    }

  doc.moveDown(2);
  doc.fontSize(9).fillColor('#555555').text('Thank you for shopping with Fashion Hub!', { align: 'center' });
  doc.text('For any queries, contact us at support@fashionhub.com', { align: 'center' });
  doc.fillColor('#000000');
  } catch (err) {
    // Let error bubble to response stream
  }

  doc.end();
};

// Generate product list PDF by category
exports.generateProductListPDF = async (products, category) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const fileName = `${category}_products_${Date.now()}.pdf`;
      const filePath = path.join(__dirname, '../../uploads/', fileName);

      doc.pipe(fs.createWriteStream(filePath));

      // Attractive header with logo on the top-right
      const headerHeight = 110;
      doc.save();
      doc.rect(0, 0, doc.page.width, headerHeight).fill('#0d1b2a');
      doc.fillColor('#ffffff');
      doc.font('Helvetica-Bold').fontSize(20).text('Fashion Hub', 50, 30);
      doc.font('Helvetica').fontSize(9).text('Beautiful clothes · Fast delivery', 50, 55);
      try {
        const logoPath = path.join(__dirname, '../../fashion-hub-frontend/public/images/logo.png');
        const logoWidth = 90;
        const logoX = doc.page.width - doc.page.margins.right - logoWidth;
        const logoY = 15;
        if (fs.existsSync(logoPath)) {
          doc.image(logoPath, logoX, logoY, { width: logoWidth });
        }
      } catch (_) {}
      doc.moveTo(doc.page.margins.left, headerHeight - 10).lineTo(doc.page.width - doc.page.margins.right, headerHeight - 10).lineWidth(2).stroke('#f4a261');
      doc.restore();
      doc.moveDown(5);
      doc.fontSize(14).text(`${category.toUpperCase()} PRODUCTS`, { align: 'center' });
      doc.moveDown();
      doc.fontSize(10).text(`Generated: ${new Date().toLocaleDateString()}`, { align: 'center' });
      doc.moveDown(2);

      // Table header
      doc.fontSize(10);
      doc.text('Product Name', 50, doc.y);
      doc.text('Brand', 250, doc.y);
      doc.text('Price', 350, doc.y);
      doc.text('Stock', 420, doc.y);
      doc.text('Status', 480, doc.y);
      doc.moveDown();
      doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown(0.5);

      // Products
      products.forEach(product => {
        doc.fontSize(9);
        doc.text(product.name, 50, doc.y, { width: 190 });
        doc.text(product.brand || 'N/A', 250, doc.y);
        doc.text(`${product.salePrice.toFixed(2)}`, 350, doc.y);
        doc.text(product.stock.toString(), 420, doc.y);
        doc.text(product.stock > 10 ? 'In Stock' : 'Low Stock', 480, doc.y);
        doc.moveDown();

        if (doc.y > 700) {
          doc.addPage();
        }
      });

      // Summary
      doc.moveDown();
      doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown();
      doc.fontSize(10).text(`Total Products: ${products.length}`, 50);

      doc.end();

      doc.on('finish', () => {
        resolve(filePath);
      });

      doc.on('error', (err) => {
        reject(err);
      });
    } catch (error) {
      reject(error);
    }
  });
};