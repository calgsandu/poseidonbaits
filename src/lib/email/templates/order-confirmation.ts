import { SITE_URL } from "../client";
import { COLORS, escapeHtml, formatPrice, renderLayout } from "./layout";

export type OrderEmailItem = {
  name: string;
  variantLabel: string | null;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
};

export type OrderEmailShipping = {
  fullName: string;
  phone: string;
  street: string;
  city: string;
  region: string | null;
  postalCode: string | null;
  country: string;
};

export type OrderEmailProps = {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  items: OrderEmailItem[];
  subtotal: number;
  shippingCost: number;
  total: number;
  currency: string;
  shipping: OrderEmailShipping;
  notes?: string | null;
};

function renderItemsTable(
  items: OrderEmailItem[],
  subtotal: number,
  shippingCost: number,
  total: number,
  currency: string,
) {
  const rows = items
    .map((item) => {
      const variant = item.variantLabel
        ? `<div style="margin-top:4px;font-size:12px;color:${COLORS.MUTED};">${escapeHtml(item.variantLabel)}</div>`
        : "";
      return `
        <tr>
          <td style="padding:14px 12px;border-bottom:1px solid #E6ECF1;font-size:14px;">
            <div style="font-weight:600;color:${COLORS.PRIMARY};">${escapeHtml(item.name)}</div>
            ${variant}
            <div style="margin-top:4px;font-size:12px;color:${COLORS.MUTED};">Cantitate: ${item.quantity} × ${formatPrice(item.unitPrice, currency)}</div>
          </td>
          <td align="right" style="padding:14px 12px;border-bottom:1px solid #E6ECF1;font-size:14px;font-weight:700;color:${COLORS.PRIMARY};white-space:nowrap;">
            ${formatPrice(item.totalPrice, currency)}
          </td>
        </tr>`;
    })
    .join("");

  const shippingLine =
    shippingCost === 0
      ? `<span style="color:#2DA14F;font-weight:600;">Gratuită</span>`
      : formatPrice(shippingCost, currency);

  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:16px 0 8px;border-collapse:collapse;">
      ${rows}
      <tr>
        <td style="padding:12px;font-size:14px;color:${COLORS.MUTED};">Subtotal</td>
        <td align="right" style="padding:12px;font-size:14px;color:${COLORS.TEXT};">${formatPrice(subtotal, currency)}</td>
      </tr>
      <tr>
        <td style="padding:4px 12px;font-size:14px;color:${COLORS.MUTED};">Livrare</td>
        <td align="right" style="padding:4px 12px;font-size:14px;color:${COLORS.TEXT};">${shippingLine}</td>
      </tr>
      <tr>
        <td style="padding:14px 12px;border-top:2px solid ${COLORS.PRIMARY};font-size:16px;font-weight:700;color:${COLORS.PRIMARY};text-transform:uppercase;letter-spacing:0.08em;">Total</td>
        <td align="right" style="padding:14px 12px;border-top:2px solid ${COLORS.PRIMARY};font-size:18px;font-weight:700;color:${COLORS.PRIMARY};">${formatPrice(total, currency)}</td>
      </tr>
    </table>`;
}

function renderShippingBlock(shipping: OrderEmailShipping) {
  const parts = [
    shipping.street,
    shipping.city,
    shipping.region,
    shipping.postalCode,
    shipping.country,
  ]
    .filter((v): v is string => !!v && v.trim().length > 0)
    .map((v) => escapeHtml(v))
    .join(", ");

  return `
    <div style="margin-top:20px;padding:16px;background-color:${COLORS.SURFACE};border-radius:12px;">
      <div style="font-size:12px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:${COLORS.PRIMARY};margin-bottom:8px;">Adresă de livrare</div>
      <div style="font-size:14px;color:${COLORS.TEXT};line-height:1.6;">
        <div style="font-weight:600;">${escapeHtml(shipping.fullName)}</div>
        <div>${escapeHtml(shipping.phone)}</div>
        <div>${parts}</div>
      </div>
    </div>`;
}

export function renderOrderConfirmationEmail(props: OrderEmailProps) {
  const { orderNumber, customerName, items, subtotal, shippingCost, total, currency, shipping, notes } = props;
  const name = customerName || shipping.fullName;
  const greeting = name
    ? `Salut, ${escapeHtml(name.split(" ")[0] ?? name)}!`
    : "Salut!";

  const notesBlock = notes
    ? `<div style="margin-top:16px;padding:12px 16px;border-left:4px solid ${COLORS.SECONDARY};background-color:${COLORS.SURFACE};border-radius:8px;font-size:13px;color:${COLORS.TEXT};">
        <strong>Notă:</strong> ${escapeHtml(notes)}
      </div>`
    : "";

  const body = `
    <p style="margin:0 0 12px;">${greeting}</p>
    <p style="margin:0 0 12px;">Îți mulțumim pentru comandă! Am primit-o cu succes și o vom procesa în cel mai scurt timp.</p>
    <div style="display:inline-block;margin:12px 0;padding:8px 14px;background-color:${COLORS.SURFACE};border-radius:999px;font-size:13px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:${COLORS.PRIMARY};">
      Comandă #${escapeHtml(orderNumber)}
    </div>
    ${renderItemsTable(items, subtotal, shippingCost, total, currency)}
    ${renderShippingBlock(shipping)}
    ${notesBlock}
    <p style="margin:20px 0 0;color:${COLORS.MUTED};font-size:13px;">Te vom contacta la telefonul indicat pentru confirmarea livrării.</p>
  `;

  return {
    subject: `Comanda ${orderNumber} a fost primită`,
    html: renderLayout({
      title: "Comanda ta a fost primită",
      preheader: `Am primit comanda ${orderNumber}. Total ${formatPrice(total, currency)}.`,
      body,
      cta: {
        label: "Vezi comanda",
        href: `${SITE_URL}/checkout/confirmare/${encodeURIComponent(orderNumber)}`,
      },
    }),
  };
}

export function renderAdminOrderEmail(props: OrderEmailProps) {
  const { orderNumber, customerName, customerEmail, items, subtotal, shippingCost, total, currency, shipping, notes } = props;

  const notesBlock = notes
    ? `<div style="margin-top:12px;padding:12px 16px;border-left:4px solid ${COLORS.SECONDARY};background-color:${COLORS.SURFACE};border-radius:8px;font-size:13px;"><strong>Notă client:</strong> ${escapeHtml(notes)}</div>`
    : "";

  const body = `
    <p style="margin:0 0 12px;">A fost plasată o comandă nouă.</p>
    <div style="display:inline-block;margin:4px 0 16px;padding:8px 14px;background-color:${COLORS.PRIMARY};border-radius:999px;font-size:13px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#FFFFFF;">
      #${escapeHtml(orderNumber)}
    </div>
    <div style="padding:14px 16px;background-color:${COLORS.SURFACE};border-radius:12px;margin-bottom:8px;">
      <div style="font-size:12px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;color:${COLORS.PRIMARY};margin-bottom:6px;">Client</div>
      <div style="font-size:14px;line-height:1.6;">
        <div style="font-weight:600;">${escapeHtml(customerName || shipping.fullName)}</div>
        <div>${escapeHtml(customerEmail)}</div>
        <div>${escapeHtml(shipping.phone)}</div>
      </div>
    </div>
    ${renderItemsTable(items, subtotal, shippingCost, total, currency)}
    ${renderShippingBlock(shipping)}
    ${notesBlock}
  `;

  return {
    subject: `[Comandă nouă] ${orderNumber} · ${formatPrice(total, currency)}`,
    html: renderLayout({
      title: "Comandă nouă în magazin",
      preheader: `${customerName || shipping.fullName} a plasat o comandă de ${formatPrice(total, currency)}.`,
      body,
      cta: {
        label: "Deschide în admin",
        href: `${SITE_URL}/admin/comenzi`,
      },
    }),
  };
}
