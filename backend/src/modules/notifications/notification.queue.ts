import { Queue, Worker, Job } from 'bullmq';
import { queueConnectionOptions } from '../../config/queue';
import nodemailer from 'nodemailer';

// 1. Initialize BullMQ Queue
export const notificationQueue = new Queue('notifications', {
  connection: queueConnectionOptions,
});

notificationQueue.on('error', (err) => {
  console.warn('⚠️ BullMQ Notification Queue Error (Redis down):', err.message);
});

// Configure local Maildev SMTP transporter or public SMTP from ENV
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'localhost',
  port: parseInt(process.env.SMTP_PORT || '1025'),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
  },
});

interface EmailJobData {
  type: 'email';
  to: string;
  subject: string;
  body: string;
}

interface SMSJobData {
  type: 'sms';
  to: string;
  message: string;
}

interface WhatsAppJobData {
  type: 'whatsapp';
  to: string;
  message: string;
}

type NotificationJobData = EmailJobData | SMSJobData | WhatsAppJobData;

// 2. Initialize Queue Worker
export const notificationWorker = new Worker(
  'notifications',
  async (job: Job<NotificationJobData>) => {
    const { data } = job;
    console.log(`✉️ Worker processing notification job [${job.id}]: type=${data.type}`);

    switch (data.type) {
      case 'email':
        await transporter.sendMail({
          from: process.env.SMTP_FROM || 'noreply@kiaan.com',
          to: data.to,
          subject: data.subject,
          html: data.body,
        });
        console.log(`✅ Email sent successfully to ${data.to}`);
        break;

      case 'sms':
        // Extension template:
        // await twilioClient.messages.create({ body: data.message, to: data.to, ... })
        console.log(`💬 [SMS Mock] Sent to ${data.to}: "${data.message}"`);
        break;

      case 'whatsapp':
        // Extension template:
        // await axios.post('https://graph.facebook.com/v19.0/whatsapp_api/messages', { ... })
        console.log(`🟢 [WhatsApp Mock] Sent to ${data.to}: "${data.message}"`);
        break;

      default:
        throw new Error('Unsupported notification type');
    }
  },
  {
    connection: queueConnectionOptions,
    concurrency: 5, // process up to 5 jobs concurrently
  }
);

notificationWorker.on('completed', (job) => {
  console.log(`✅ Notification job [${job.id}] completed`);
});

notificationWorker.on('failed', (job, err) => {
  console.error(`❌ Notification job [${job?.id}] failed with error:`, err);
});

notificationWorker.on('error', (err) => {
  console.warn('⚠️ BullMQ Notification Worker Error (Redis down):', err.message);
});
