import * as config from '../../config.js';
import { UnauthorizedError } from '../errors.js';
import { logger } from '../logger.js';

export async function create() {
  const payload = {
    auth: {
      identity: {
        methods: ['password'],
        password: {
          user: {
            name: config.storage.user,
            domain: { id: 'default' },
            password: config.storage.password,
          },
        },
      },
      scope: {
        project: {
          name: config.storage.tenant,
          domain: { id: 'default' },
        },
      },
    },
  };
  const response = await fetch(config.storage.authUrl, {
    method: 'POST',
    body: JSON.stringify(payload),
    headers: { 'content-type': 'application/json' },
  });
  if (response.status === 401) throw new UnauthorizedError();
  if (!response.ok) {
    const content = await response.text().catch(() => null);
    logger.error({ status: response.status, content }, 'error while fetching file storage token');
    throw new Error(`error while fetching file storage token with status ${response.status}`);
  }
  const jsonResponse = await response.json();

  return {
    value: response.headers.get('x-subject-token'),
    expiresAt: jsonResponse.token.expires_at,
  };
}
