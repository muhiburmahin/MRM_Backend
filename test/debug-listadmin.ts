// Debug script to find the actual error in listAdmin
import { createTestApp } from './helpers/create-app';
import { FakePrisma } from './helpers/fake-prisma';

async function main() {
  const { app, db } = await createTestApp();
  const http = (await import('supertest')).default;

  const ADMIN = { authorization: 'Bearer admin-token' };

  // Create a draft product
  const createRes = await http(app.getHttpServer())
    .post('/api/v1/admin/products')
    .set(ADMIN)
    .send({
      slug: 'test-product',
      translations: [{ locale: 'en', name: 'Test Product', tagline: 'A test', summary: 'A test product.' }],
    });
  console.log('Create status:', createRes.status);
  console.log('Create body:', JSON.stringify(createRes.body, null, 2));

  // List admin products
  const listRes = await http(app.getHttpServer())
    .get('/api/v1/admin/products?isPublished=false')
    .set(ADMIN);

  console.log('List status:', listRes.status);
  console.log('List body:', JSON.stringify(listRes.body, null, 2));

  await app.close();
}

main().catch(console.error);
