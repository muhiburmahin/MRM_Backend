import { SubscribersService } from './subscribers.service';
import { SubscriberStatus } from '@prisma/client';

describe('SubscribersService', () => {
  const prisma = {
    subscriber: { findUnique: jest.fn(), findFirst: jest.fn(), create: jest.fn(), update: jest.fn(), findMany: jest.fn(), count: jest.fn() },
  };
  const mail = { sendNewsletterConfirmation: jest.fn().mockResolvedValue(true) };
  const service = new SubscribersService(prisma as never, mail as never);

  beforeEach(() => jest.clearAllMocks());

  it('creates a PENDING subscriber and sends a confirm email', async () => {
    prisma.subscriber.findUnique.mockResolvedValue(null);
    prisma.subscriber.create.mockResolvedValue({ id: '1' });
    const res = await service.subscribe({ email: 'Test@Example.com', consentGiven: true, source: 'blog' });
    expect(res.message).toMatch(/check your inbox/i);
    expect(prisma.subscriber.create).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ email: 'test@example.com', status: SubscriberStatus.PENDING }) }),
    );
    expect(mail.sendNewsletterConfirmation).toHaveBeenCalledTimes(1);
  });

  it('does not create a second row for an already CONFIRMED email', async () => {
    prisma.subscriber.findUnique.mockResolvedValue({ id: '1', status: SubscriberStatus.CONFIRMED });
    await service.subscribe({ email: 'a@b.com', consentGiven: true });
    expect(prisma.subscriber.create).not.toHaveBeenCalled();
    expect(mail.sendNewsletterConfirmation).not.toHaveBeenCalled();
  });

  it('confirms a PENDING subscriber by token', async () => {
    prisma.subscriber.findFirst.mockResolvedValue({ id: '1', status: SubscriberStatus.PENDING });
    prisma.subscriber.update.mockResolvedValue({ id: '1' });
    const res = await service.confirm('a'.repeat(64));
    expect(res.message).toMatch(/confirmed/i);
    expect(prisma.subscriber.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ status: SubscriberStatus.CONFIRMED }) }),
    );
  });
});
