import { NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { and, asc, eq, inArray, sql as dsql, type SQL } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth/helpers";
import { db } from "@/lib/db";
import {
  neonAuthUsers,
  orderItems,
  orderStatusEnum,
  orders,
} from "@/lib/db/schema";
import { rateLimitHeaders, rateLimitResponse, requireRateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const TZ = "Europe/Chisinau";
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const STATUS_LABEL: Record<string, string> = {
  pending: "În așteptare",
  confirmed: "Confirmată",
  processing: "Procesare",
  shipped: "Expediată",
  delivered: "Livrată",
  cancelled: "Anulată",
  refunded: "Rambursată",
};

function addDaysISO(iso: string, delta: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + delta);
  return dt.toISOString().slice(0, 10);
}

function formatDate(d: Date): string {
  return new Intl.DateTimeFormat("ro-RO", {
    timeZone: TZ,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

function headerStyle(
  cell: ExcelJS.Cell,
  color: string = "FF0B2545",
) {
  cell.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 11 };
  cell.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: color },
  };
  cell.alignment = { vertical: "middle", horizontal: "left" };
  cell.border = {
    bottom: { style: "thin", color: { argb: "FF134074" } },
  };
}

export async function GET(req: Request) {
  const ipLimit = await requireRateLimit("adminExport", { request: req });
  if (!ipLimit.success) return rateLimitResponse(ipLimit);

  const currentUser = await requireAdmin();
  const limit = await requireRateLimit("adminExport", {
    request: req,
    identifier: `user:${currentUser.session.user.id}`,
  });
  if (!limit.success) return rateLimitResponse(limit);

  const url = new URL(req.url);
  const from = url.searchParams.get("from");
  const to = url.searchParams.get("to");
  const statusParam = url.searchParams.get("status");

  if (!from || !DATE_RE.test(from) || !to || !DATE_RE.test(to)) {
    return NextResponse.json(
      { error: "Parametrii 'from' și 'to' (YYYY-MM-DD) sunt obligatorii." },
      { status: 400 },
    );
  }

  const statuses = (statusParam ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter((s): s is (typeof orderStatusEnum.enumValues)[number] =>
      (orderStatusEnum.enumValues as readonly string[]).includes(s),
    );

  // Timezone-correct boundaries (local midnight → UTC instant)
  const endExclusive = addDaysISO(to, 1);
  const sinceTs = dsql`(${from}::timestamp AT TIME ZONE 'Europe/Chisinau')`;
  const untilTs = dsql`(${endExclusive}::timestamp AT TIME ZONE 'Europe/Chisinau')`;

  const conditions: SQL[] = [
    dsql`${orders.createdAt} >= ${sinceTs}`,
    dsql`${orders.createdAt} < ${untilTs}`,
  ];
  if (statuses.length > 0) {
    conditions.push(inArray(orders.status, statuses));
  }
  const whereClause = and(...conditions);

  const rows = await db
    .select({
      orderId: orders.id,
      orderNumber: orders.orderNumber,
      status: orders.status,
      createdAt: orders.createdAt,
      subtotal: orders.subtotal,
      shippingCost: orders.shippingCost,
      discountAmount: orders.discountAmount,
      total: orders.total,
      currency: orders.currency,
      shippingName: orders.shippingName,
      shippingPhone: orders.shippingPhone,
      shippingStreet: orders.shippingStreet,
      shippingCity: orders.shippingCity,
      shippingRegion: orders.shippingRegion,
      shippingPostalCode: orders.shippingPostalCode,
      shippingCountry: orders.shippingCountry,
      guestEmail: orders.guestEmail,
      notes: orders.notes,
      userName: neonAuthUsers.name,
      userEmail: neonAuthUsers.email,
    })
    .from(orders)
    .leftJoin(neonAuthUsers, eq(orders.userId, neonAuthUsers.id))
    .where(whereClause)
    .orderBy(asc(orders.createdAt));

  const wb = new ExcelJS.Workbook();
  wb.creator = "Poseidon Baits Admin";
  wb.created = new Date();

  // --- Sheet "Comenzi" (summary) ---
  const summary = wb.addWorksheet("Comenzi", {
    views: [{ state: "frozen", ySplit: 1 }],
  });
  summary.columns = [
    { header: "Nr. comandă", key: "orderNumber", width: 18 },
    { header: "Dată", key: "date", width: 18 },
    { header: "Status", key: "status", width: 14 },
    { header: "Client", key: "client", width: 28 },
    { header: "Email", key: "email", width: 28 },
    { header: "Telefon", key: "phone", width: 16 },
    { header: "Adresă", key: "street", width: 32 },
    { header: "Oraș", key: "city", width: 18 },
    { header: "Regiune", key: "region", width: 16 },
    { header: "Cod poștal", key: "postal", width: 12 },
    { header: "Țară", key: "country", width: 14 },
    { header: "Subtotal", key: "subtotal", width: 12 },
    { header: "Livrare", key: "shipping", width: 12 },
    { header: "Reducere", key: "discount", width: 12 },
    { header: "Total", key: "total", width: 12 },
    { header: "Monedă", key: "currency", width: 10 },
    { header: "Note client", key: "notes", width: 40 },
  ];

  for (const o of rows) {
    summary.addRow({
      orderNumber: o.orderNumber,
      date: formatDate(o.createdAt),
      status: STATUS_LABEL[o.status] ?? o.status,
      client: o.userName ?? o.shippingName,
      email: o.userEmail ?? o.guestEmail ?? "",
      phone: o.shippingPhone,
      street: o.shippingStreet,
      city: o.shippingCity,
      region: o.shippingRegion ?? "",
      postal: o.shippingPostalCode ?? "",
      country: o.shippingCountry,
      subtotal: Number(o.subtotal),
      shipping: Number(o.shippingCost),
      discount: Number(o.discountAmount),
      total: Number(o.total),
      currency: o.currency,
      notes: o.notes ?? "",
    });
  }

  // Totals row
  if (rows.length > 0) {
    const totalRow = summary.addRow({
      orderNumber: "TOTAL",
      subtotal: { formula: `SUM(L2:L${rows.length + 1})` },
      shipping: { formula: `SUM(M2:M${rows.length + 1})` },
      discount: { formula: `SUM(N2:N${rows.length + 1})` },
      total: { formula: `SUM(O2:O${rows.length + 1})` },
    });
    totalRow.font = { bold: true };
    totalRow.eachCell((cell) => {
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFEEF2F7" },
      };
    });
  }

  // Header style + number formats + status color banding
  summary.getRow(1).eachCell((c) => headerStyle(c));
  summary.getRow(1).height = 22;
  ["L", "M", "N", "O"].forEach((col) => {
    summary.getColumn(col).numFmt = "#,##0.00";
  });
  summary.getColumn("B").alignment = { horizontal: "left" };

  // Conditional-ish color for status cells
  const statusColors: Record<string, string> = {
    "În așteptare": "FFFFF4CE",
    "Confirmată": "FFDCEEFB",
    "Procesare": "FFDCEEFB",
    "Expediată": "FFDCEEFB",
    "Livrată": "FFD4EDDA",
    "Anulată": "FFE6E6E6",
    "Rambursată": "FFF8D7DA",
  };
  for (let i = 2; i <= rows.length + 1; i++) {
    const cell = summary.getCell(`C${i}`);
    const color = statusColors[String(cell.value ?? "")];
    if (color) {
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: color },
      };
      cell.font = { bold: true };
      cell.alignment = { horizontal: "center" };
    }
  }

  // --- Sheet "Linii produse" (line-items) ---
  {
    const orderIds = rows.map((r) => r.orderId);
    const items = orderIds.length
      ? await db
          .select({
            orderId: orderItems.orderId,
            productName: orderItems.productName,
            variantInfo: orderItems.variantInfo,
            quantity: orderItems.quantity,
            unitPrice: orderItems.unitPrice,
            totalPrice: orderItems.totalPrice,
          })
          .from(orderItems)
          .where(inArray(orderItems.orderId, orderIds))
      : [];

    const itemsByOrder = new Map<string, typeof items>();
    for (const it of items) {
      const arr = itemsByOrder.get(it.orderId) ?? [];
      arr.push(it);
      itemsByOrder.set(it.orderId, arr);
    }

    const itemsSheet = wb.addWorksheet("Linii produse", {
      views: [{ state: "frozen", ySplit: 1 }],
    });
    itemsSheet.columns = [
      { header: "Nr. comandă", key: "orderNumber", width: 18 },
      { header: "Dată", key: "date", width: 18 },
      { header: "Status", key: "status", width: 14 },
      { header: "Client", key: "client", width: 28 },
      { header: "Oraș", key: "city", width: 16 },
      { header: "Produs", key: "product", width: 42 },
      { header: "Variantă", key: "variant", width: 28 },
      { header: "Cantitate", key: "qty", width: 10 },
      { header: "Preț unitar", key: "unit", width: 12 },
      { header: "Total linie", key: "line", width: 12 },
      { header: "Monedă", key: "currency", width: 10 },
    ];

    let totalQty = 0;
    let totalRevenue = 0;
    for (const o of rows) {
      const list = itemsByOrder.get(o.orderId) ?? [];
      if (list.length === 0) continue;
      for (const it of list) {
        const variantText = it.variantInfo
          ? Object.entries(it.variantInfo as Record<string, unknown>)
              .map(([k, v]) => `${k}: ${v}`)
              .join(", ")
          : "";
        totalQty += it.quantity;
        totalRevenue += Number(it.totalPrice);
        itemsSheet.addRow({
          orderNumber: o.orderNumber,
          date: formatDate(o.createdAt),
          status: STATUS_LABEL[o.status] ?? o.status,
          client: o.userName ?? o.shippingName,
          city: o.shippingCity,
          product: it.productName,
          variant: variantText,
          qty: it.quantity,
          unit: Number(it.unitPrice),
          line: Number(it.totalPrice),
          currency: o.currency,
        });
      }
    }

    if (totalQty > 0) {
      const row = itemsSheet.addRow({
        orderNumber: "TOTAL",
        qty: totalQty,
        line: totalRevenue,
      });
      row.font = { bold: true };
      row.eachCell((cell) => {
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FFEEF2F7" },
        };
      });
    }

    itemsSheet.getRow(1).eachCell((c) => headerStyle(c));
    itemsSheet.getRow(1).height = 22;
    itemsSheet.getColumn("I").numFmt = "#,##0.00";
    itemsSheet.getColumn("J").numFmt = "#,##0.00";
  }

  // --- Optional: Aggregated products sheet (pivot-like summary) ---
  const productTotals = new Map<
    string,
    { qty: number; revenue: number }
  >();
  {
    const orderIds = rows.map((r) => r.orderId);
    if (orderIds.length > 0) {
      const agg = await db
        .select({
          name: orderItems.productName,
          qty: dsql<string>`sum(${orderItems.quantity})`,
          revenue: dsql<string>`sum(${orderItems.totalPrice})`,
        })
        .from(orderItems)
        .where(inArray(orderItems.orderId, orderIds))
        .groupBy(orderItems.productName)
        .orderBy(dsql`sum(${orderItems.totalPrice}) desc`);
      for (const a of agg) {
        productTotals.set(a.name, {
          qty: Number(a.qty ?? 0),
          revenue: Number(a.revenue ?? 0),
        });
      }
    }
  }

  const topSheet = wb.addWorksheet("Rezumat produse");
  topSheet.columns = [
    { header: "Produs", key: "name", width: 50 },
    { header: "Bucăți vândute", key: "qty", width: 16 },
    { header: "Venit (lei)", key: "revenue", width: 16 },
  ];
  for (const [name, t] of productTotals) {
    topSheet.addRow({ name, qty: t.qty, revenue: t.revenue });
  }
  topSheet.getRow(1).eachCell((c) => headerStyle(c));
  topSheet.getColumn("C").numFmt = "#,##0.00";

  const buffer = (await wb.xlsx.writeBuffer()) as ArrayBuffer;

  const filename = `comenzi_${from}_${to}.xlsx`;

  return new NextResponse(buffer, {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Content-Length": String(buffer.byteLength),
      "Cache-Control": "no-store",
      ...Object.fromEntries(rateLimitHeaders(limit)),
    },
  });
}
