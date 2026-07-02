import { stripe } from '@/lib/stripe';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    if (!startDate || !endDate) {
      return NextResponse.json({ error: 'Se requieren fechas de inicio y fin' }, { status: 400 });
    }

    const startTimestamp = Math.floor(new Date(startDate).getTime() / 1000);
    const endTimestamp = Math.floor(new Date(endDate).getTime() / 1000);

    const allInvoices = [];
    let hasMore = true;
    let startingAfter = undefined;

    while (hasMore) {
      const response = await stripe.invoices.list({
        created: {
          gte: startTimestamp,
          lte: endTimestamp,
        },
        status: 'paid',
        limit: 100,
        starting_after: startingAfter,
      });

      for (const invoice of response.data) {
        if (invoice.invoice_pdf) {
          allInvoices.push({
            id: invoice.id,
            number: invoice.number || invoice.id,
            pdfUrl: invoice.invoice_pdf,
            amount: invoice.amount_paid,
            date: invoice.created,
          });
        }
      }

      hasMore = response.has_more;
      if (hasMore && response.data.length > 0) {
        startingAfter = response.data[response.data.length - 1].id;
      }
    }

    return NextResponse.json({ invoices: allInvoices });
  } catch (error: any) {
    console.error('Error fetching invoices:', error);
    return NextResponse.json({ error: error.message || 'Error al obtener facturas' }, { status: 500 });
  }
}
