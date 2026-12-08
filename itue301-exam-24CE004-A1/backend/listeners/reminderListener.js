
const { appointmentEvents } = require("../events/appointmentEvents");

const registerReminderListener = () => {
  appointmentEvents.on("appointment-booked", (data) => {
    const startTime = new Date().toLocaleString();

    console.log(
      `[REMINDER] start - ${startTime} - Appointment ${data.appointmentNo}`
    );

    setTimeout(() => {
      try {
        console.log(
          `[REMINDER] SMS sent to patient for appointment ${data.appointmentNo}`
        );

        console.log(
          `[REMINDER] done - ${new Date().toLocaleString()} - Appointment ${data.appointmentNo}`
        );
      } catch (error) {
        console.error("[REMINDER] Error:", error.message);
      }
    }, 2000);
  });
};

module.exports = registerReminderListener;
