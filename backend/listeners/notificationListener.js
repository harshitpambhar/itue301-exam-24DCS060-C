const parcelEvents = require('../events/parcelEvents');

// Register listener once when this module is required at server startup
parcelEvents.on('parcel-booked', ({ trackingId, destinationCity, email }) => {
  try {
    console.log(
      `[NOTIFY] start [${new Date().toISOString()}] Sending SMS notification for ${trackingId} (${destinationCity}) to ${email}`
    );

    setTimeout(() => {
      try {
        console.log(
          `[NOTIFY] done  [${new Date().toISOString()}] SMS notification sent for ${trackingId} to ${email}`
        );
      } catch (err) {
        console.error('[NOTIFY] error during delayed notification:', err.message);
      }
    }, 2000);
  } catch (err) {
    console.error('[NOTIFY] error scheduling notification:', err.message);
  }
});
