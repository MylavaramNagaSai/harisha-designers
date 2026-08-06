const safeRender = (val: any, fallback: string = "") => val ?? fallback;

const formatMediaLinks = (mediaArray: any[] | undefined) => {
  if (!mediaArray || mediaArray.length === 0) return "• None attached";
  return mediaArray.map((m, i) => `• ${m.description || `Attachment ${i + 1}`}:\n  ${m.url}`).join('\n');
};

export const WhatsAppEngine = {
  // Dynamically accepts the Collab Partner's brandName
  generateNewOrderMessage: (orderId: string, payload: any, brandName: string) => {
    let msg = `*${brandName.toUpperCase()} ATELIER*\n\nDear *${safeRender(payload.customerName || payload.customer)}*,\nYour bespoke order has been successfully logged! Here are your complete design details:\n\n`;
    
    msg += `*ORDER SUMMARY*\n• Order ID: #${safeRender(orderId).slice(0, 8).toUpperCase()}\n• Target Delivery: ${safeRender(payload.targetDelivery || payload.deliveryDate)} ${payload.isPriority || payload.priority ? '*(PRIORITY)*' : ''}\n• Status: *${safeRender(payload.status)}*\n\n`;
    
    msg += `*DESIGN SPECIFICATIONS*\n• Details: ${safeRender(payload.itemSpecs || payload.item)}\n`;
    if (payload.remarks) msg += `• Notes: ${safeRender(payload.remarks)}\n`;
    if (payload.refLink || payload.extraWorkLink) msg += `• Ref Link: ${safeRender(payload.refLink || payload.extraWorkLink)}\n\n`;

    msg += `*LIVE ATTACHMENTS*\n`;
    msg += `_Measurements:_\n${formatMediaLinks(payload.measurements)}\n\n`;
    msg += `_Design References:_\n${formatMediaLinks(payload.workImages)}\n`;
    if (payload.video) msg += `\n_Video Reference:_\n• ${payload.video}\n`;
    msg += `\n`;

    msg += `*ITEMIZED BILLING*\n`;
    if (Array.isArray(payload.billItems)) {
      payload.billItems.forEach((item: any) => {
        if (item && typeof item.name === 'string') msg += `• ${item.name} - ₹${Number(item.amount || 0)}\n`;
      });
    }
    msg += `------------------------\n`;
    msg += `• Grand Total: ₹${Number(payload.totalAmount || payload.total || 0)}\n`;
    msg += `• Advance Paid: ₹${Number(payload.advancePaid || payload.advance || 0)}\n`;
    msg += `• Pending Balance: ₹${Number(payload.pendingBalance || payload.pending || 0)}\n\n`;

    msg += `Our master artisans will begin crafting your piece immediately. We will keep you updated!\n\nWarmest regards,\n*${brandName}*`;
    
    return encodeURIComponent(msg);
  },

  generateUpdateMessage: (orderId: string, oldData: any, newData: any, brandName: string) => {
    let msg = `*${brandName.toUpperCase()} UPDATE*\n\nDear *${safeRender(newData.customerName || newData.customer)}*,\nYour bespoke order (#${safeRender(orderId).slice(0, 8).toUpperCase()}) has been updated in our system.\n\n`;

    let changes = [];
    if (oldData.status !== newData.status) changes.push(`• Status changed to: *${newData.status}*`);
    if ((oldData.targetDelivery || oldData.deliveryDate) !== (newData.targetDelivery || newData.deliveryDate)) changes.push(`• Delivery updated to: *${newData.targetDelivery || newData.deliveryDate}*`);
    const oldPending = Number(oldData.pendingBalance ?? oldData.pending ?? 0);
    const newPending = Number(newData.pendingBalance ?? newData.pending ?? 0);
    if (oldPending !== newPending) changes.push(`• Pending Balance updated: *₹${newPending}*`);
    
    if (changes.length > 0) {
      msg += `*KEY UPDATES:*\n${changes.join('\n')}\n\n`;
    } else {
      msg += `*CURRENT STATUS:* ${safeRender(newData.status)}\n\n`;
    }

    msg += `*UPDATED ORDER SNAPSHOT:*\n`;
    msg += `• Target Delivery: ${safeRender(newData.targetDelivery || newData.deliveryDate)} ${newData.isPriority || newData.priority ? '*(PRIORITY)*' : ''}\n\n`;
    
    msg += `*DESIGN SPECIFICATIONS*\n• Details: ${safeRender(newData.itemSpecs || newData.item)}\n`;
    if (newData.remarks) msg += `• Notes: ${safeRender(newData.remarks)}\n`;
    if (newData.refLink || newData.extraWorkLink) msg += `• Ref Link: ${safeRender(newData.refLink || newData.extraWorkLink)}\n\n`;

    msg += `*LIVE ATTACHMENTS*\n`;
    msg += `_Measurements:_\n${formatMediaLinks(newData.measurements)}\n\n`;
    msg += `_Design References:_\n${formatMediaLinks(newData.workImages)}\n`;
    if (newData.video) msg += `\n_Video Reference:_\n• ${newData.video}\n`;
    msg += `\n`;

    msg += `*ITEMIZED BILLING*\n`;
    if (Array.isArray(newData.billItems)) {
      newData.billItems.forEach((item: any) => {
        if (item && typeof item.name === 'string') msg += `• ${item.name} - ₹${Number(item.amount || 0)}\n`;
      });
    }
    msg += `------------------------\n`;
    msg += `• Grand Total: ₹${Number(newData.totalAmount || newData.total || 0)}\n`;
    msg += `• Advance Paid: ₹${Number(newData.advancePaid || newData.advance || 0)}\n`;
    msg += `• Pending Balance: ₹${Number(newData.pendingBalance || newData.pending || 0)}\n\n`;

    msg += `Please review the updated details above. Reach out if you have any questions!\n\nWarm regards,\n*${brandName}*`;
    
    return encodeURIComponent(msg);
  },

  getWhatsAppLink: (phone: string, encodedMessage: string) => {
    const cleanPhone = String(phone).replace(/\D/g, '');
    return `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
  }
};