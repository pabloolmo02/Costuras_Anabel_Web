require('dotenv').config({ path: '.env.local' });
require('dotenv').config({ path: '.env' });

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

async function findDuplicates() {
  console.log('Buscando suscripciones duplicadas en Stripe...');
  const activeStatuses = ['active', 'past_due', 'trialing'];
  let hasMore = true;
  let startingAfter = undefined;
  
  // customerId -> array de suscripciones activas
  const customerSubs = {};
  let totalChecked = 0;

  while (hasMore) {
    const params = { limit: 100, status: 'all' };
    if (startingAfter) params.starting_after = startingAfter;
    
    const response = await stripe.subscriptions.list(params);
    
    for (const sub of response.data) {
      if (activeStatuses.includes(sub.status)) {
        if (!customerSubs[sub.customer]) {
          customerSubs[sub.customer] = [];
        }
        customerSubs[sub.customer].push(sub);
      }
    }
    
    totalChecked += response.data.length;
    
    if (response.has_more) {
      startingAfter = response.data[response.data.length - 1].id;
    } else {
      hasMore = false;
    }
  }

  console.log(`Se han analizado ${totalChecked} suscripciones en total.`);
  console.log('\n--- RESULTADOS: CLIENTES CON SUSCRIPCIONES DUPLICADAS ---');
  
  let found = 0;
  
  for (const customerId in customerSubs) {
    const subs = customerSubs[customerId];
    if (subs.length > 1) {
      found++;
      try {
        const customer = await stripe.customers.retrieve(customerId);
        console.log(`\n⚠️ Cliente: ${customer.email || customer.name || customerId}`);
        console.log(`   Tiene ${subs.length} suscripciones activas/past_due:`);
        subs.forEach((s, index) => {
          console.log(`   ${index + 1}. ID: ${s.id} | Estado: ${s.status} | Creada: ${new Date(s.created * 1000).toLocaleDateString()}`);
        });
      } catch (e) {
        console.log(`\n⚠️ Cliente ID: ${customerId} (Error obteniendo datos del cliente)`);
      }
    }
  }
  
  if (found === 0) {
    console.log('¡Buenas noticias! No hay ningún cliente con suscripciones duplicadas activas.');
  } else {
    console.log(`\nSe han encontrado ${found} clientes con duplicados. Debes entrar a Stripe y cancelar manualmente las sobrantes.`);
  }
}

findDuplicates().then(() => process.exit(0)).catch(console.error);
