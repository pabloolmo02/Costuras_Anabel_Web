require('dotenv').config({ path: '.env.local' });
require('dotenv').config({ path: '.env' });

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

async function findDuplicatesByEmail() {
  console.log('Buscando clientes y agrupándolos por email...');
  
  let hasMore = true;
  let startingAfter = undefined;
  
  // email -> array de suscripciones
  const emailSubs = {};
  
  while (hasMore) {
    const params = { limit: 100, status: 'all', expand: ['data.customer'] };
    if (startingAfter) params.starting_after = startingAfter;
    
    const response = await stripe.subscriptions.list(params);
    
    for (const sub of response.data) {
      if (['active', 'past_due', 'unpaid', 'canceled'].includes(sub.status)) {
        const customer = sub.customer;
        const email = customer.email ? customer.email.toLowerCase() : 'sin-email';
        
        if (!emailSubs[email]) {
          emailSubs[email] = [];
        }
        emailSubs[email].push({
          id: sub.id,
          status: sub.status,
          customerId: customer.id,
          created: new Date(sub.created * 1000).toLocaleDateString(),
          current_period_end: new Date(sub.current_period_end * 1000).toLocaleDateString()
        });
      }
    }
    
    if (response.has_more) {
      startingAfter = response.data[response.data.length - 1].id;
    } else {
      hasMore = false;
    }
  }

  let found = 0;
  
  console.log('\n--- CLIENTES CON MÚLTIPLES SUSCRIPCIONES (Incluso canceladas o en otros IDs) ---');
  for (const email in emailSubs) {
    const subs = emailSubs[email];
    if (subs.length > 1) {
      // Filtrar para mostrar solo si al menos una está activa y otra está dando la lata (past_due o unpaid)
      // O si hay algo sospechoso
      const hasActive = subs.some(s => s.status === 'active');
      const hasFailing = subs.some(s => s.status === 'past_due' || s.status === 'unpaid' || s.status === 'canceled');
      
      if (hasActive && hasFailing) {
        found++;
        console.log(`\n⚠️ Email: ${email}`);
        subs.forEach((s, idx) => {
          console.log(`   ${idx + 1}. Sub ID: ${s.id} | Status: ${s.status} | Customer: ${s.customerId} | Fin ciclo: ${s.current_period_end}`);
        });
      }
    }
  }
  
  if (found === 0) {
    console.log('\nNo se encontraron conflictos de suscripciones mixtas (activas + fallidas) para el mismo correo.');
  }
}

findDuplicatesByEmail().then(() => process.exit(0)).catch(console.error);
