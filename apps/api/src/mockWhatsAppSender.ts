export interface MockReminderMessage {
  appId: string;
  customerId: string;
  customerName: string;
  balancePaise: number;
  message: string;
}

/** Never contacts WhatsApp or any external service. */
export function sendMockWhatsApp(input: MockReminderMessage) {
  const result = { provider: "mock-whatsapp", status: "mock_sent" as const, ...input };
  console.info(`[mock-whatsapp] ${input.customerName}: ₹${(input.balancePaise / 100).toFixed(2)}`);
  return result;
}
