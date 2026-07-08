const supabase = require("../supabaseClient");

// 📥 Create a new calendar event
exports.createEvent = async (req, res) => {
  const { school_id, title, description, start_date, end_date } = req.body;

  const { data, error } = await supabase.from("calendar").insert([
    {
      school_id,
      title,
      description,
      start_date,
      end_date,
    },
  ]);

  if (error) return res.status(400).json({ error: error.message });
  res.status(201).json({
    message: "event created successfully",
  });
};

// 📤 Get all calendar events for a school
exports.getEventsBySchool = async (req, res) => {
  const { school_id } = req.query;

  const { data, error } = await supabase
    .from("calendar")
    .select("*")
    .eq("school_id", school_id)
    .order("start_date", { ascending: true });

  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
};

// 🔁 Update an event
exports.updateEventByDate = async (req, res) => {
  const { school_id, start_date } = req.query;
  const { title, description, new_start_date, end_date } = req.body;

  if (!school_id || !start_date) {
    return res
      .status(400)
      .json({ error: "school_id and start_date are required." });
  }

  // Fetch events for the school first
  const { data: allEvents, error: fetchError } = await supabase
    .from("calendar")
    .select("*")
    .eq("school_id", school_id);

  if (fetchError) return res.status(400).json({ error: fetchError.message });

  // Match start_date by comparing just the date part
  const match = allEvents.find((event) =>
    event.start_date?.startsWith(start_date)
  );

  if (!match) {
    return res.status(404).json({
      message: "No event found for the given school and date.",
    });
  }

  const { data, error } = await supabase
    .from("calendar")
    .update({
      title: title || match.title,
      description: description || match.description,
      start_date: new_start_date || match.start_date,
      end_date: end_date || match.end_date,
    })
    .eq("id", match.id);

  if (error) return res.status(400).json({ error: error.message });

  res.json({ message: "Event updated", data });
};

// ❌ Delete an event
exports.deleteEventByDate = async (req, res) => {
  const { school_id, start_date } = req.query;

  if (!school_id || !start_date) {
    return res
      .status(400)
      .json({ error: "school_id and start_date are required." });
  }

  // Fetch all events to find one matching the date
  const { data: allEvents, error: findError } = await supabase
    .from("calendar")
    .select("*")
    .eq("school_id", school_id);

  if (findError) {
    return res.status(400).json({ error: findError.message });
  }

  const match = allEvents.find((event) =>
    event.start_date?.startsWith(start_date)
  );

  if (!match) {
    return res
      .status(404)
      .json({ message: "No event found for the given school and date." });
  }

  // Delete the matching event
  const { data, error } = await supabase
    .from("calendar")
    .delete()
    .eq("id", match.id);

  if (error) return res.status(400).json({ error: error.message });

  res.json({ message: "Event deleted", data });
};
