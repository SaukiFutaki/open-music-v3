import dotenv from 'dotenv';
import amqp from 'amqplib';
import MailSender from './MailSender';
import PlaylistService from './PlaylistService';

dotenv.config();

const init = async () => {
  const mailSender = new MailSender();
  const playlistService = new PlaylistService(mailSender);

  const connection = await amqp.connect(process.env.RABBITMQ_SERVER as string);
  const channel = await connection.createChannel();

  await channel.assertQueue('export:playlists', {
    durable: true,
  });

  channel.consume('export:playlists', async (message) => {
    if (message) {
      try {
        await playlistService.listen(message);
      } catch (error) {
        console.error('Error', error);
      } finally {
        channel.ack(message);
      }
    }
  });

  console.log('SERVER CONSUMER RUNNING...');

  const gracefulShutdown = () => {
    connection.close().then(() => {
      console.log('AMQP connection closed.');
      process.exit(0);
    });
  };

  process.on('SIGINT', gracefulShutdown);
  process.on('SIGTERM', gracefulShutdown);
};

init();
