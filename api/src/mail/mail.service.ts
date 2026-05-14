import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: nodemailer.Transporter;

  constructor(private config: ConfigService) {
    const port = config.get<number>('SMTP_PORT', 1025);
    const user = config.get<string>('SMTP_USER');
    const pass = config.get<string>('SMTP_PASS');
    const isProd = config.get('NODE_ENV') === 'production';

    this.transporter = nodemailer.createTransport({
      host: config.get('SMTP_HOST', 'localhost'),
      port,
      secure: port === 465,
      ...(user ? { auth: { user, pass } } : {}),
      ...(isProd ? { requireTLS: true } : { ignoreTLS: true }),
    });
  }

  async sendPasswordReset(email: string, name: string, token: string) {
    const url = `${this.config.get('FRONTEND_URL')}/reset-password?token=${token}`;
    await this.send({
      to: email,
      subject: 'Réinitialisation de votre mot de passe Mixit',
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2ECC71;">🍳 Mixit</h2>
          <p>Bonjour ${name || 'Chef'},</p>
          <p>Vous avez demandé à réinitialiser votre mot de passe.</p>
          <p>
            <a href="${url}" style="background:#2ECC71;color:white;padding:12px 24px;border-radius:6px;text-decoration:none;display:inline-block;">
              Réinitialiser mon mot de passe
            </a>
          </p>
          <p style="color:#999;font-size:12px;">Ce lien expire dans 1 heure. Si vous n'avez pas fait cette demande, ignorez cet email.</p>
        </div>
      `,
    });
  }

  async sendWelcome(email: string, name: string) {
    await this.send({
      to: email,
      subject: 'Bienvenue sur Mixit 🍳',
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2ECC71;">🍳 Bienvenue sur Mixit !</h2>
          <p>Bonjour ${name || 'Chef'},</p>
          <p>Votre compte a été créé avec succès. Vous pouvez maintenant :</p>
          <ul>
            <li>Saisir vos ingrédients et découvrir des recettes</li>
            <li>Gérer votre pantry pour zéro gaspillage</li>
            <li>Sauvegarder vos recettes favorites</li>
          </ul>
          <p><em>Mix it, Match it, Meal it.</em></p>
        </div>
      `,
    });
  }

  private async send(options: { to: string; subject: string; html: string }) {
    try {
      await this.transporter.sendMail({
        from: this.config.get('SMTP_FROM', 'noreply@mixit.app'),
        ...options,
      });
    } catch (err) {
      this.logger.error(`Erreur envoi email à ${options.to}: ${err.message}`);
    }
  }
}
