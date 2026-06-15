require('dotenv').config({ path: '.env.local' });
require('dotenv').config({ path: '.env' });

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

async function checkUser() {
  const email = 'unpezensal@gmail.com';
  console.log(`Buscando a: ${email} en Stripe...`);
  
  const customers = await stripe.customers.search({
    query: `email:\'${email}\'`,
    expand: ['data.subscriptions']
  });

  if (customers.data.length === 0) {
    console.log("No se encontró ningún cliente en Stripe con este correo exacto.");
  }

  customers.data.forEach(customer => {
    console.log(`\n=== Cliente ID: ${customer.id} ===`);
    console.log(`Nombre: ${customer.name}`);
    console.log(`Email: ${customer.email}`);
    console.log(`Suscripciones asociadas: ${customer.subscriptions.data.length}`);
    
    customer.subscriptions.data.forEach(sub => {
      console.log(`  - Sub ID: ${sub.id}`);
      console.log(`  - Estado: ${sub.status}`);
      console.log(`  - Inicio: ${new Date(sub.created * 1000).toLocaleString()}`);
    });
  });
  
  console.log('\nBuscando si hay errores de tipeo (ej. unpezensal, pezensal)...');
  const allCustomers = await stripe.customers.list({ limit: 100 });
  // We won't list all 10k customers, just doing a basic fuzzy search is hard in Stripe API.
  // Let's use the search API with a wildcard or substring if possible.
  const similarCustomers = await stripe.customers.search({
    query: `email~\'unpezensal\' OR name~\'pezensal\'`
  });
  
  similarCustomers.data.forEach(customer => {
    if (customer.email !== email) {
      console.log(`Parecido encontrado: ${customer.email} (Nombre: ${customer.name})`);
    }
  });
}

checkUser().then(() => process.exit(0)).catch(console.error);
