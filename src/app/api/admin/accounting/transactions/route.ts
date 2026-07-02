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
    // Para que incluya todo el día final, le sumamos 24 horas y restamos 1 segundo
    const endTimestamp = Math.floor(new Date(endDate).getTime() / 1000) + 86399;

    const allTransactions = [];
    let hasMore = true;
    let startingAfter = undefined;

    while (hasMore) {
      const response = await stripe.balanceTransactions.list({
        created: {
          gte: startTimestamp,
          lte: endTimestamp,
        },
        limit: 100,
        starting_after: startingAfter,
      });

      // Añadimos solo las transacciones relevantes (charges y refunds)
      const relevantTransactions = response.data.filter(
        t => t.type === 'charge' || t.type === 'refund' || t.type === 'payment'
      );
      
      allTransactions.push(...relevantTransactions);

      hasMore = response.has_more;
      if (hasMore && response.data.length > 0) {
        startingAfter = response.data[response.data.length - 1].id;
      }
    }

    // Configurar cabeceras del CSV (Formato Europeo)
    const headers = [
      'Fecha',
      'Tipo',
      'ID Transacción',
      'Descripción',
      'Estado',
      'Importe Bruto (€)',
      'Base Imponible (€)',
      'IVA 21% (€)',
      'Comisión Stripe (€)',
      'Importe Neto (€)'
    ];

    // BOM para que Excel detecte UTF-8 correctamente + Cabeceras separadas por punto y coma
    let csvContent = '\uFEFF' + headers.join(';') + '\n';
    
    let sumBruto = 0;
    let sumBase = 0;
    let sumIva = 0;
    let sumComision = 0;
    let sumNeto = 0;

    // Función auxiliar para formatear números en formato europeo (ej: 12,34)
    const formatNumber = (num: number) => num.toFixed(2).replace('.', ',');

    allTransactions.forEach((t) => {
      const date = new Date(t.created * 1000).toLocaleDateString('es-ES');
      const type = t.type === 'refund' ? 'Devolución' : 'Cobro';
      const description = `"${(t.description || '').replace(/"/g, '""')}"`;
      
      // En Stripe los importes están en céntimos
      const bruto = t.amount / 100;
      const comision = t.fee / 100;
      const neto = t.net / 100;

      // Calcular Base Imponible e IVA (Asumiendo 21% IVA incluido en el bruto)
      const baseImponible = bruto / 1.21;
      const iva = bruto - baseImponible;

      // Sumatorios
      sumBruto += bruto;
      sumBase += baseImponible;
      sumIva += iva;
      sumComision += comision;
      sumNeto += neto;

      const row = [
        date,
        type,
        t.id,
        description,
        t.status,
        formatNumber(bruto),
        formatNumber(baseImponible),
        formatNumber(iva),
        formatNumber(comision),
        formatNumber(neto)
      ];

      csvContent += row.join(';') + '\n';
    });

    // Fila final con sumatorios
    csvContent += '\n'; // Fila vacía para separar
    const totalRow = [
      '',
      '',
      '',
      '"TOTALES"',
      '',
      formatNumber(sumBruto),
      formatNumber(sumBase),
      formatNumber(sumIva),
      formatNumber(sumComision),
      formatNumber(sumNeto)
    ];
    csvContent += totalRow.join(';') + '\n';

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="transacciones_${startDate}_al_${endDate}.csv"`,
      },
    });

  } catch (error: any) {
    console.error('Error fetching transactions:', error);
    return NextResponse.json({ error: error.message || 'Error al obtener transacciones' }, { status: 500 });
  }
}
