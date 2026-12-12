const { createTestApp } = require('./test/helpers/create-app');
const request = require('supertest');

async function main() {
  const { app, db } = await createTestApp();
  const ADMIN = { Cookie: 'mrm_session=e2e-admin-session-token', Origin: 'http://allowed.example' };
  
  // create a product
  const cr = await request(app.getHttpServer()).post('/api/v1/admin/products').set(ADMIN).send({
    slug: 'test-product',
    translations: [{ locale: 'en', name: 'Test', tagline: 'T', summary: 'S', body: { x: 1 } }]
  });
  console.log('CREATE:', cr.status, JSON.stringify(cr.body).slice(0, 300));
  
  // list with isPublished=false
  const lr = await request(app.getHttpServer()).get('/api/v1/admin/products?isPublished=false').set(ADMIN);
  console.log('LIST STATUS:', lr.status);
  console.log('LIST BODY:', JSON.stringify(lr.body).slice(0, 1000));
  
  await app.close();
}
main().catch(e => { console.error(e); process.exit(1); });
