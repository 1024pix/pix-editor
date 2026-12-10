import nock from 'nock';
import { describe, expect, it, vi } from 'vitest';
import { create } from '../../../../lib/infrastructure/repositories/file-storage-token-repository.js';
import { logger } from '../../../../lib/infrastructure/logger.js';

describe('Integration | Repository | file-storage-token-repository', () => {
  describe('#create', () => {
    it('logs and throws when the storage auth fails', async function() {
      const loggerSpy = vi.spyOn(logger, 'error');
      nock('https://storage.auth.example.net')
        .post('/api/auth')
        .reply(500, 'Storage down');

      const promise = create();

      await expect(promise).rejects.toThrow('error while fetching file storage token with status 500');
      expect(loggerSpy).toHaveBeenCalledWith(
        { status: 500, content: 'Storage down' },
        'error while fetching file storage token',
      );
    });

    it('fetches correctly', async function() {
      const payload = {
        auth: {
          identity: {
            methods: ['password'],
            password: {
              user: {
                name: 'storageUser',
                domain: { id: 'default' },
                password: 'storagePassword',
              },
            },
          },
          scope: {
            project: {
              name: 'storageTenant',
              domain: { id: 'default' },
            },
          },
        },
      };

      const tokenScope = nock('https://storage.auth.example.net')
        .post('/api/auth', payload)
        .reply(200, { token: { expires_at: '2021-03-23Z00:00:00' } }, { 'x-subject-token': '123' });

      const token = await create();

      expect(tokenScope.isDone()).to.be.true;
      expect(token).to.deep.equal({
        value: '123',
        expiresAt: '2021-03-23Z00:00:00',
      });
    });
  });
});
