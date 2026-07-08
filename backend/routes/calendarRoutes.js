const express = require("express");
const router = express.Router();
const calendarController = require("../controllers/calendarController");

router.post("/calendar", calendarController.createEvent); // Create event
router.get("/calendar", calendarController.getEventsBySchool); // Get events by school_id
router.put("/calendar/by-date", calendarController.updateEventByDate);
router.delete("/calendar/by-date", calendarController.deleteEventByDate);

module.exports = router;
