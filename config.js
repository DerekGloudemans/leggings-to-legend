// Only use your Supabase PUBLISHABLE key (or legacy anon key). Never a secret/service-role key.
window.WORKOUT_CONFIG = {
  supabaseUrl: "https://xtbkrfaxscelgbdxykso.supabase.co",
  supabaseKey: "sb_publishable_hATG-39aIfeINeNxwNwcIw_az5k-lFy",
  goals: [
    { id: "biceps", label: "Biceps", target: "10 reps · 20 lbs", muscles: ["biceps"] },
    { id: "rdl", label: "RDL", target: "10 reps · 135 lbs", muscles: ["lower_back", "glutes"] },
    { id: "hip_thrust", label: "Hip thrust", target: "10 reps · 165 lbs", muscles: ["glutes"] },
    { id: "pullups", label: "Pullups", target: "8 reps · good form", muscles: ["upper_back"] },
    { id: "chest", label: "Chest", target: "10 reps · 55 lbs", muscles: ["chest"] },
    { id: "consistency", label: "Consistency", target: "2 gym sessions a week · 3 consecutive weeks", muscles: ["smile", "abs", "back_definition"] },
    { id: "hip_thrust_bonus", label: "Too easy!", target: "I did 1 hip thrust rep at 225.", muscles: ["glutes"], growthScale: 8 }
  ]
};
