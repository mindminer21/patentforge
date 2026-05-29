import axios from 'axios';

export async function fireWebhook(url: string, payload: object): Promise<void> {
  await axios.post(url, payload, { timeout: 10000 });
}
