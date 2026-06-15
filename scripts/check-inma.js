require('dotenv').config({ path: '.env.local' });
require('dotenv').config({ path: '.env' });

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

async function checkInma() {
  const email = 'inma-joaquin@hotmail.com';
  console.log(`Buscando clientes para: ${email}\n`);
  
  const customers = await stripe.customers.search({
    query: `email:\'${email}\'`,
    expand: ['data.subscriptions']
  });

  customers.data.forEach(customer => {
    console.log(`=== Cliente ID: ${customer.id} ===`);
    console.log(`Nombre: ${customer.name}`);
    console.log(`Suscripciones asociadas a este ID: ${customer.subscriptions.data.length}`);
    
    customer.subscriptions.data.forEach(sub => {
      console.log(`  - Sub ID: ${sub.id}`);
      console.log(`  - Estado: ${sub.status}`);
      console.log(`  - Inicio: ${new Date(sub.created * 1000).toLocaleString()}`);
      console.log(`  - Fin periodo actual: ${new Date(sub.current_period_end * 1000).toLocaleString()}`);
    });
    console.log('--------------------------------------------------\n');
  });
}

checkInma().then(() => process.exit(0)).catch(console.error);
