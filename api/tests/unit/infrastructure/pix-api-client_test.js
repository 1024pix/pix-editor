import { describe, describe as context, expect, it, vi } from 'vitest';
import nock from 'nock';
import * as pixApiClient from '../../../lib/infrastructure/pix-api-client.js';
import { cache } from '../../../lib/infrastructure/cache.js';
import { logger } from '../../../lib/infrastructure/logger.js';

describe('Unit | Infrastructure | PIX API Client', () => {
  describe('#request', () => {
    context('when token is in cache', () => {
      it('should call the API', async () => {
        // given
        const payload = { some: 'payload' };
        const token = 'token';
        vi.spyOn(cache, 'get').mockImplementation((spyKey) => {
          if (spyKey === 'pix-api-token') {
            return token;
          }
        });

        const requestInterceptor = nock('https://api.test.pix.fr')
          .patch('/api/cache/model/id', payload)
          .matchHeader('Authorization', `Bearer ${token}`)
          .reply(200);

        // when
        await pixApiClient.request({ url: '/api/cache/model/id', payload });

        // then
        expect(requestInterceptor.isDone()).to.be.true;
      });

      it('should refresh the token when receiving a 401', async () => {
        // given
        const payload = { some: 'payload' };
        const token = 'token';
        const newToken = 'myNewToken';
        vi.spyOn(cache, 'get').mockImplementation((spyKey) => {
          if (spyKey === 'pix-api-token') {
            return token;
          }
        });

        const firstRequestInterceptor = nock('https://api.test.pix.fr')
          .patch('/api/cache/model/id', payload)
          .matchHeader('Authorization', `Bearer ${token}`)
          .reply(401);

        const authInterceptor = nock('https://api.test.pix.fr')
          .post('/api/token', 'username=adminUser&password=123&grant_type=password')
          .matchHeader('Content-Type', 'application/x-www-form-urlencoded')
          .reply(200, { access_token: newToken });

        const secondRequestInterceptor = nock('https://api.test.pix.fr')
          .patch('/api/cache/model/id', payload)
          .matchHeader('Authorization', `Bearer ${newToken}`)
          .reply(200);

        // when
        await pixApiClient.request({ url: '/api/cache/model/id', payload });

        // then
        expect(firstRequestInterceptor.isDone()).to.be.true;
        expect(authInterceptor.isDone()).to.be.true;
        expect(secondRequestInterceptor.isDone()).to.be.true;
      });

      it('should not refresh the token forever and returns the error', async () => {
        // given
        const payload = { some: 'payload' };
        const token = 'token';
        const newToken = 'myNewToken';
        vi.spyOn(cache, 'get').mockImplementation((spyKey) => {
          if (spyKey === 'pix-api-token') {
            return token;
          }
        });
        const loggerSpy = vi.spyOn(logger, 'error');

        const firstRequestInterceptor = nock('https://api.test.pix.fr')
          .patch('/api/cache/model/id', payload)
          .matchHeader('Authorization', `Bearer ${token}`)
          .reply(401);

        const authInterceptor = nock('https://api.test.pix.fr')
          .post('/api/token', 'username=adminUser&password=123&grant_type=password')
          .matchHeader('Content-Type', 'application/x-www-form-urlencoded')
          .reply(200, { access_token: newToken });

        const secondRequestInterceptor = nock('https://api.test.pix.fr')
          .patch('/api/cache/model/id', payload)
          .matchHeader('Authorization', `Bearer ${newToken}`)
          .reply(401, 'Non');

        try {
          // when
          await pixApiClient.request({ url: '/api/cache/model/id', payload });
          expect.fail('should raise an error');
        } catch (e) {
          expect(e.message).to.equal('something went wrong when reaching PixAPI Client, with status 401');
        }

        // then
        expect(loggerSpy).toHaveBeenCalledWith(
          { status: 401, content: 'Non', url: 'https://api.test.pix.fr/api/cache/model/id' },
          'something went wrong when reaching PixAPI Client',
        );
        expect(firstRequestInterceptor.isDone()).to.be.true;
        expect(authInterceptor.isDone()).to.be.true;
        expect(secondRequestInterceptor.isDone()).to.be.true;
      });

      it('should log and throw the status error even when reading the response body fails', async () => {
        // given
        vi.spyOn(cache, 'get').mockReturnValue('token');
        vi.spyOn(globalThis, 'fetch').mockResolvedValue({
          ok: false,
          status: 500,
          url: 'https://api.test.pix.fr/api/cache/model/id',
          text: () => Promise.reject(new Error('body read failure')),
        });
        const loggerSpy = vi.spyOn(logger, 'error');

        // when
        const promise = pixApiClient.request({ url: '/api/cache/model/id', payload: {} });

        // then
        await expect(promise).rejects.toThrow('something went wrong when reaching PixAPI Client, with status 500');
        expect(loggerSpy).toHaveBeenCalledWith(
          { status: 500, content: null, url: 'https://api.test.pix.fr/api/cache/model/id' },
          'something went wrong when reaching PixAPI Client',
        );
      });
    });

    context('when token is not in cache', () => {
      it('should authenticate', async () => {
        const payload = { some: 'payload' };
        const token = 'token';
        vi.spyOn(cache, 'get').mockImplementation((spyKey) => {
          if (spyKey === 'pix-api-token') {
            return null;
          }
        });

        const requestInterceptor = nock('https://api.test.pix.fr')
          .patch('/api/cache/model/id', payload)
          .matchHeader('Authorization', `Bearer ${token}`)
          .reply(200);

        const authInterceptor = nock('https://api.test.pix.fr')
          .post('/api/token', 'username=adminUser&password=123&grant_type=password')
          .matchHeader('Content-Type', 'application/x-www-form-urlencoded')
          .reply(200, { access_token: token });

        // when
        await pixApiClient.request({ url: '/api/cache/model/id', payload });

        // then
        expect(requestInterceptor.isDone()).to.be.true;
        expect(authInterceptor.isDone()).to.be.true;
      });

      it('should store token in cache', async () => {
        const payload = { some: 'payload' };
        const token = 'token';
        vi.spyOn(cache, 'get').mockImplementation((spyKey) => {
          if (spyKey === 'pix-api-token') {
            return null;
          }
        });
        vi.spyOn(cache, 'set');

        nock('https://api.test.pix.fr')
          .patch('/api/cache/model/id', payload)
          .matchHeader('Authorization', `Bearer ${token}`)
          .reply(200);

        nock('https://api.test.pix.fr')
          .post('/api/token', 'username=adminUser&password=123&grant_type=password')
          .matchHeader('Content-Type', 'application/x-www-form-urlencoded')
          .reply(200, { access_token: token });

        // when
        await pixApiClient.request({ url: '/api/cache/model/id', payload });

        // then
        expect(cache.set).toHaveBeenCalled();
      });

      it('should log and throw when authentication fails', async () => {
        // given
        vi.spyOn(cache, 'get').mockReturnValue(null);
        const loggerSpy = vi.spyOn(logger, 'error');

        nock('https://api.test.pix.fr')
          .post('/api/token', 'username=adminUser&password=123&grant_type=password')
          .reply(400, 'Bad credentials');

        // when
        const promise = pixApiClient.request({ url: '/api/cache/model/id', payload: {} });

        // then
        await expect(promise).rejects.toThrow('fetching token to pix API failed with status 400');
        expect(loggerSpy).toHaveBeenCalledWith(
          { status: 400, content: 'Bad credentials' },
          'Error when fetching token to pix API',
        );
      });
    });
  });
});
