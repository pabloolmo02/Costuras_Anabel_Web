require('dotenv').config({ path: '.env.local' });
require('dotenv').config({ path: '.env' });

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

async function cancelGhosts() {
  console.log('Buscando clientes y agrupándolos por email...');
  
  let hasMore = true;
  let startingAfter = undefined;
  const emailSubs = {};
  
  while (hasMore) {
    const params = { limit: 100, status: 'all', expand: ['data.customer'] };
    if (startingAfter) params.starting_after = startingAfter;
    
    const response = await stripe.subscriptions.list(params);
    
    for (const sub of response.data) {
      if (['active', 'past_due'].includes(sub.status)) {
        const customer = sub.customer;
        const email = customer.email ? customer.email.toLowerCase() : 'sin-email';
        
        if (!emailSubs[email]) {
          emailSubs[email] = [];
        }
        emailSubs[email].push({
          id: sub.id,
          status: sub.status,
          customerId: customer.id
        });
      }
    }
    
    if (response.has_more) {
      startingAfter = response.data[response.data.length - 1].id;
    } else {
      hasMore = false;
    }
  }

  let ghostsCanceled = 0;
  
  for (const email in emailSubs) {
    const subs = emailSubs[email];
    if (subs.length > 1) {
      const activeSubs = subs.filter(s => s.status === 'active');
      const pastDueSubs = subs.filter(s => s.status === 'past_due');
      
      if (activeSubs.length >= 1 && pastDueSubs.length >= 1) {
        console.log(`\nEmail: ${email} tiene una ACTIVA y ${pastDueSubs.length} PAST_DUE (Fantasma).`);
        
        for (const ghost of pastDueSubs) {
          console.log(`Cancelando suscripción fantasma: ${ghost.id} ...`);
          await stripe.subscriptions.cancel(ghost.id);
          ghostsCanceled++;
          console.log(`✅ Cancelada.`);
        }
      }
    }
  }
  
  console.log(`\n¡Listo! Se han cancelado ${ghostsCanceled} suscripciones fantasma.`);
}

cancelGhosts().then(() => process.exit(0)).catch(console.error);
