import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { ConfigService } from '@nestjs/config';
import * as webpush from 'web-push';
import { PrismaService } from '../common/prisma/prisma.service';
import { PantryService } from '../pantry/pantry.service';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    private prisma: PrismaService,
    private pantryService: PantryService,
    private config: ConfigService,
  ) {
    const vapidPublic = this.config.get('VAPID_PUBLIC_KEY');
    const vapidPrivate = this.config.get('VAPID_PRIVATE_KEY');
    const vapidSubject = this.config.get('VAPID_SUBJECT', 'mailto:contact@mixit.app');

    if (vapidPublic && vapidPrivate) {
      webpush.setVapidDetails(vapidSubject, vapidPublic, vapidPrivate);
      this.logger.log('Web Push VAPID configuré');
    } else {
      this.logger.warn('Clés VAPID non configurées — notifications push désactivées');
    }
  }

  // ─── Abonnements ──────────────────────────────────────────────────────────

  async subscribe(userId: string, subscription: { endpoint: string; p256dh: string; auth: string }) {
    return this.prisma.pushSubscription.upsert({
      where: { endpoint: subscription.endpoint },
      update: { userId, p256dh: subscription.p256dh, auth: subscription.auth },
      create: { userId, ...subscription },
    });
  }

  async unsubscribe(userId: string, endpoint: string) {
    return this.prisma.pushSubscription.deleteMany({
      where: { userId, endpoint },
    });
  }

  // ─── Envoi d'une notification ─────────────────────────────────────────────

  async sendToUser(userId: string, payload: { title: string; body: string; url?: string }) {
    const subscriptions = await this.prisma.pushSubscription.findMany({
      where: { userId },
    });

    const results = await Promise.allSettled(
      subscriptions.map((sub) =>
        webpush.sendNotification(
          { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
          JSON.stringify(payload),
        ),
      ),
    );

    // Supprimer les abonnements invalides (endpoint expiré)
    for (let i = 0; i < results.length; i++) {
      const result = results[i];
      if (result.status === 'rejected') {
        const err = result.reason as any;
        if (err?.statusCode === 410 || err?.statusCode === 404) {
          await this.prisma.pushSubscription.delete({
            where: { endpoint: subscriptions[i].endpoint },
          }).catch(() => {});
        }
      }
    }
  }

  // ─── Job planifié : alertes péremption ────────────────────────────────────

  @Cron(CronExpression.EVERY_DAY_AT_8AM)
  async checkExpirations() {
    this.logger.log('Vérification des péremptions...');

    const users = await this.prisma.user.findMany({
      where: { pushSubscriptions: { some: {} } },
      select: { id: true },
    });

    for (const user of users) {
      const expiring = await this.pantryService.getExpiringSoon(user.id, 3);

      if (!expiring.length) continue;

      const names = expiring.map((i) => i.ingredient.name).join(', ');

      await this.sendToUser(user.id, {
        title: '⏰ Ingrédients bientôt périmés',
        body: `${names} expirent dans moins de 3 jours. Cuisinez-les ce soir !`,
        url: '/pantry',
      });

      // Marquer comme notifiés
      await this.prisma.pantryItem.updateMany({
        where: { id: { in: expiring.map((i) => i.id) } },
        data: { notified: true },
      });

      this.logger.log(`Alerte péremption envoyée à ${user.id} pour: ${names}`);
    }
  }
}
