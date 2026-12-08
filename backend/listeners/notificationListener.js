const parcelEvents = require('../events/parcelEvents');

/**
 * Register background event listeners once when the server starts.
 */
function registerNotificationListeners() {
  parcelEvents.on('parcel-booked', (payload) => {
    try {
      const startTimestamp = new Date().toISOString();
      console.log(
        `[NOTIFY] start | ${startTimestamp} | Sending SMS for ${payload.trackingId} to ${payload.email} (Destination: ${payload.destinationCity})`
      );

      // Simulate a 2-second asynchronous SMS notification without blocking the HTTP response
      setTimeout(() => {
        try {
          const doneTimestamp = new Date().toISOString();
          console.log(
            `[NOTIFY] done  | ${doneTimestamp} | SMS sent for ${payload.trackingId} to ${payload.email}`
          );
        } catch (innerErr) {
          console.error('[NOTIFY] error during async notification:', innerErr.message);
        }
      }, 2000);
    } catch (err) {
      console.error('[NOTIFY] error handling parcel-booked event:', err.message);
    }
  });
}

module.exports = registerNotificationListeners;
