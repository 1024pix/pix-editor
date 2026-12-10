import { describe, expect, it, vi } from 'vitest';
import { SlackNotifier } from '../../../../lib/infrastructure/notifications/SlackNotifier.js';
import { logger } from '../../../../lib/infrastructure/logger.js';
import nock from 'nock';

describe('Integration | Infrastructure | SlackNotifier', function() {
  describe('#constructor', function() {
    it('should throw an error when webhookUrl is not defined', function() {
      // when
      try {
        new SlackNotifier(null);
        expect.fail('Should throw exception');
        // Then
      } catch (e) {
        expect(e.message).to.equal('WebhookURL is required');
      }
    });
  });

  describe('#send', function() {
    it('should send slack notifications with given blocks', async function() {
      // given
      const webhookUrl = 'https://webhook.url';
      const slackNotifier = new SlackNotifier(`${webhookUrl}/testurl`);
      const blocks = { some: 'blocks' };

      const sendScope = nock(webhookUrl)
        .post('/testurl', blocks)
        .reply(200, { 'Content-Type': 'application/json' });

      // when
      await slackNotifier.send(blocks);

      // then
      expect(sendScope.isDone()).to.be.true;
    });

    it('should log the response status and content when Slack responds with an error', async function() {
      // given
      const webhookUrl = 'https://webhook.url';
      const slackNotifier = new SlackNotifier(`${webhookUrl}/testurl`);
      const loggerSpy = vi.spyOn(logger, 'error');

      nock(webhookUrl)
        .post('/testurl')
        .reply(500, 'Slack down');

      // when
      await slackNotifier.send({ some: 'blocks' });

      // then
      expect(loggerSpy).toHaveBeenCalledWith(
        { status: 500, content: 'Slack down' },
        'error while sending notification to Slack',
      );
    });
  });
});
