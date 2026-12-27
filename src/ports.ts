export interface Delivery {
  send(recipientId: string, template: string): Promise<'simulated' | 'queued'>;
}
export interface Video {
  source(eventId: string): Promise<string | null>;
}
export interface Analytics {
  record(event: 'arrival' | 'start' | 'complete' | 'share'): Promise<void>;
}
const fake: Delivery = {
  async send() {
    return 'simulated';
  },
};
export const localPorts: { sms: Delivery; email: Delivery; video: Video; analytics: Analytics } = {
  sms: fake,
  email: fake,
  video: {
    async source() {
      return null;
    },
  },
  analytics: { async record() {} },
};
