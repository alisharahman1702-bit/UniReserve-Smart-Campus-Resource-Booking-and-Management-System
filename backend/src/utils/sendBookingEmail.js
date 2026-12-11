import { sendEmail } from "./sendEmail.js";

const escapeHtml = (value = "") =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

export const sendBookingDecisionEmail = async (booking) => {
  const user = booking?.user;
  const resource = booking?.resource;

  if (!user?.email) {
    throw new Error("The booking user's email address was not found.");
  }

  if (!['Approved', 'Rejected'].includes(booking.status)) return;

  const approved = booking.status === "Approved";
  const subject = approved
    ? "Booking Confirmed – UniReserve"
    : "Booking Request Rejected – UniReserve";
  const heading = approved
    ? "Your Booking Has Been Confirmed"
    : "Your Booking Request Has Been Rejected";
  const message = approved
    ? "Your booking request has been approved by the administrator."
    : "Your booking request was not approved by the administrator.";
  const resourceName =
    resource?.name || booking.resourceNameSnapshot || "Selected resource";

  const rejectionReason = approved
    ? ""
    : `<p><strong>Rejection reason:</strong> ${escapeHtml(
        booking.rejectionReason || "No reason provided"
      )}</p>`;

  await sendEmail({
    to: user.email,
    subject,
    html: `
      <div style="font-family: Arial, sans-serif; color: #172033; line-height: 1.6; max-width: 640px; margin: auto;">
        <h2>${heading}</h2>
        <p>Hello ${escapeHtml(user.name || "User")},</p>
        <p>${message}</p>
        <h3>Booking Information</h3>
        <p><strong>Resource:</strong> ${escapeHtml(resourceName)}</p>
        <p><strong>Location:</strong> ${escapeHtml(resource?.location || "Not specified")}</p>
        <p><strong>Date:</strong> ${escapeHtml(booking.date)}</p>
        <p><strong>Time:</strong> ${escapeHtml(booking.startTime)}–${escapeHtml(booking.endTime)}</p>
        <p><strong>Participants:</strong> ${escapeHtml(booking.participants)}</p>
        <p><strong>Purpose:</strong> ${escapeHtml(booking.purpose)}</p>
        <p><strong>Status:</strong> ${escapeHtml(booking.status)}</p>
        ${rejectionReason}
        <p>Thank you for using UniReserve.</p>
      </div>
    `,
  });
};
