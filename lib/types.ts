export type Service = {
  _id: string;
  serviceName: string;
  category: string;
  description: string;
  price: number;
  duration: number;
  image: string;
  status: "active" | "inactive";
  createdAt: string;
};

export const CATEGORIES = [
  "Haircut & Styling",
  "Hair Coloring",
  "Hair Treatment",
  "Facial & Skincare",
  "Makeup",
  "Manicure & Pedicure",
  "Spa & Massage",
] as const;

export const TIME_SLOTS = [
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "02:00 PM",
  "03:00 PM",
  "04:00 PM",
  "05:00 PM",
] as const;

export type AppointmentStatus = "pending" | "confirmed" | "cancelled";
export type PaymentStatus = "unpaid" | "paid";

export type AppointmentService = {
  _id: string;
  serviceName: string;
  category: string;
  image: string;
  duration?: number; // শুধু /mine-এ আসে, admin তালিকায় আসে না
};

export type AppointmentCustomer = {
  _id: string;
  name: string;
  email: string;
  image?: string;
};

export type Appointment = {
  _id: string;
  serviceId: string;
  customerId: string;
  appointmentDate: string; // YYYY-MM-DD
  timeSlot: string;
  message: string;
  servicePrice: number;
  paymentStatus: PaymentStatus;
  status: AppointmentStatus;
  createdAt: string;
  service?: AppointmentService | null; // /mine ও admin তালিকায়; সার্ভিস মুছে গেলে নেই
  customer?: AppointmentCustomer | null; // শুধু admin তালিকায়
};

export type SlotInfo = {
  slot: string;
  available: boolean;
};

export type TransactionStatus = "paid" | "failed";

export type Transaction = {
  _id: string;
  appointmentId: string;
  customerId: string;
  amount: number;
  currency: string;
  stripeSessionId: string;
  status: TransactionStatus;
  createdAt: string; // updatedAt নেই
};

export type UserRow = {
  _id: string;
  name: string;
  email: string;
  image?: string;
  isBlocked: boolean;
  createdAt?: string;
};

export type TransactionRow = Transaction & {
  appointmentDate?: string;
  timeSlot?: string;
  service?: { serviceName: string; image: string } | null;
  customer?: { name: string; email: string } | null;
};