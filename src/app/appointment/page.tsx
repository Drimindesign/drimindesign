import type { Metadata } from "next";
import { AppointmentPage } from "@/features/appointment";

export const metadata: Metadata = {
  title: "Book a Call With a UI/UX Designer in Pune",
  description:
    "Book a 30-minute video call with Dhruval Patel, a UI/UX designer in Pune, to talk through your app, website or brand project. Pick a time that suits you.",
  alternates: { canonical: "/appointment" },
};

export default function Appointment(): React.ReactElement {
  return <AppointmentPage />;
}
