// app/admin/dashboard/custom/utils/whatsapp-engine.ts
import { OrderPayload, ManualMeasurement } from "../types";

const safeRender = (val: any, fallback: string = "") => val ?? fallback;

// Helper to format an array of media objects into a clickable WhatsApp list
const formatMediaLinks = (mediaArray: any[] | undefined) => {
  if (!mediaArray || mediaArray.length === 0) return "• None attached";
  return mediaArray.map((m, i) => `• ${m.description || `Attachment ${i + 1}`}:\n  ${m.url}`).join('\n');
};

// --- Helper to format manual measurements into a clean list ---
const formatManualMeasurements = (measurements?: ManualMeasurement[]) => {
  if (!measurements || measurements.length === 0) return "";
  
  let text = `*MANUAL MEASUREMENTS*\n`;
  measurements.forEach(m => {
    // Looks like: "• Chest: 36 in (Keep loose)"
    text += `• ${m.area}: ${m.size} ${m.remarks ? `(${m.remarks})` : ""}\n`;
  });
  return text + `\n`;
};

export const WhatsAppEngine = {
  // ==========================================
  // 1. NEW ORDER MESSAGE GENERATOR
  // ==========================================
  generateNewOrderMessage: (orderId: string, payload: OrderPayload) => {
    // 👇 THIS IS THE MAGIC LINE: The website link goes first so WhatsApp uses it for the preview!
    let msg = `*HARISHA DESIGNERS*\n🌐 https://harishadesigners.com\n\nDear *${safeRender(payload.customerName)}*,\nYour bespoke order has been successfully logged! Here are your complete design details:\n\n`;
    
    // Summary
    msg += `*ORDER SUMMARY*\n• Order ID: #${safeRender(orderId).slice(0, 8).toUpperCase()}\n• Target Delivery: ${safeRender(payload.targetDelivery)} ${payload.isPriority ? '*(PRIORITY)*' : ''}\n• Status: *${safeRender(payload.status)}*\n\n`;
    
    // Specifications
    msg += `*DESIGN SPECIFICATIONS*\n• Details: ${safeRender(payload.itemSpecs)}\n`;
    if (payload.remarks) msg += `• Notes: ${safeRender(payload.remarks)}\n`;
    if (payload.refLink) msg += `• Ref Link: ${safeRender(payload.refLink)}\n\n`;

    // Live Media Links
    msg += `*LIVE ATTACHMENTS*\n`;
    msg += `_Measurements (Images):_\n${formatMediaLinks(payload.measurements)}\n\n`;
    msg += `_Design References:_\n${formatMediaLinks(payload.workImages)}\n`;
    if (payload.video) msg += `\n_Video Reference:_\n• ${payload.video}\n`;
    msg += `\n`;

    // Inject Manual Measurements
    msg += formatManualMeasurements(payload.manualMeasurements);

    // Financials
    msg += `*ITEMIZED BILLING*\n`;
    if (Array.isArray(payload.billItems)) {
      payload.billItems.forEach((item: any) => {
        if (item && typeof item.name === 'string') msg += `• ${item.name} - ₹${Number(item.amount || 0)}\n`;
      });
    }
    msg += `------------------------\n`;
    msg += `• Grand Total: ₹${Number(payload.totalAmount || 0)}\n`;
    msg += `• Advance Paid: ₹${Number(payload.advancePaid || 0)}\n`;
    msg += `• Pending Balance: ₹${Number(payload.pendingBalance || 0)}\n\n`;

    msg += `Our master artisans will begin crafting your piece immediately. We will keep you updated!\n\nWarmest regards,\n*Harisha Designers*`;
    
    return encodeURIComponent(msg);
  },

  // ==========================================
  // 2. UPDATE ORDER MESSAGE GENERATOR
  // ==========================================
  generateUpdateMessage: (orderId: string, oldData: any, newData: OrderPayload) => {
    // 👇 AND HERE TOO for order updates!
    let msg = `*HARISHA DESIGNERS UPDATE*\n🌐 https://harishadesigners.com\n\nDear *${safeRender(newData.customerName)}*,\nYour bespoke order (#${safeRender(orderId).slice(0, 8).toUpperCase()}) has been updated in our system.\n\n`;

    // Highlight Quick Changes
    let changes = [];
    if (oldData.status !== newData.status) changes.push(`• Status changed to: *${newData.status}*`);
    if (oldData.targetDelivery !== newData.targetDelivery) changes.push(`• Delivery updated to: *${newData.targetDelivery}*`);
    const oldPending = Number(oldData.pendingBalance ?? oldData.pending ?? 0);
    if (oldPending !== newData.pendingBalance) changes.push(`• Pending Balance updated: *₹${newData.pendingBalance}*`);
    
    if (changes.length > 0) {
      msg += `*KEY UPDATES:*\n${changes.join('\n')}\n\n`;
    } else {
      msg += `*CURRENT STATUS:* ${safeRender(newData.status)}\n\n`;
    }

    // Full Updated Snapshot
    msg += `*UPDATED ORDER SNAPSHOT:*\n`;
    msg += `• Target Delivery: ${safeRender(newData.targetDelivery)} ${newData.isPriority ? '*(PRIORITY)*' : ''}\n\n`;
    
    msg += `*DESIGN SPECIFICATIONS*\n• Details: ${safeRender(newData.itemSpecs)}\n`;
    if (newData.remarks) msg += `• Notes: ${safeRender(newData.remarks)}\n`;
    if (newData.refLink) msg += `• Ref Link: ${safeRender(newData.refLink)}\n\n`;

    // Live Media Links
    msg += `*LIVE ATTACHMENTS*\n`;
    msg += `_Measurements (Images):_\n${formatMediaLinks(newData.measurements)}\n\n`;
    msg += `_Design References:_\n${formatMediaLinks(newData.workImages)}\n`;
    if (newData.video) msg += `\n_Video Reference:_\n• ${newData.video}\n`;
    msg += `\n`;

    // Inject Manual Measurements
    msg += formatManualMeasurements(newData.manualMeasurements);

    // Financials
    msg += `*ITEMIZED BILLING*\n`;
    if (Array.isArray(newData.billItems)) {
      newData.billItems.forEach((item: any) => {
        if (item && typeof item.name === 'string') msg += `• ${item.name} - ₹${Number(item.amount || 0)}\n`;
      });
    }
    msg += `------------------------\n`;
    msg += `• Grand Total: ₹${Number(newData.totalAmount || 0)}\n`;
    msg += `• Advance Paid: ₹${Number(newData.advancePaid || 0)}\n`;
    msg += `• Pending Balance: ₹${Number(newData.pendingBalance || 0)}\n\n`;

    msg += `Please review the updated details above. Reach out if you have any questions!\n\nWarm regards,\n*Harisha Designers*`;
    
    return encodeURIComponent(msg);
  },

  // ==========================================
  // 3. SECURE LINK GENERATOR
  // ==========================================
  getWhatsAppLink: (phone: string, encodedMessage: string) => {
    const cleanPhone = String(phone).replace(/\D/g, '');
    return `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
  }
};