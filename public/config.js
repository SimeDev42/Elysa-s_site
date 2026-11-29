/* Verified interactive datasets for elysasecret.com.
   Primary copy lives directly in static HTML for SEO and instant rendering. */
window.SITE_CONFIG = {
  brand: {
    name: "Elysa's Secret",
    tagline: "Applied AI research team · Danish national champions"
  },

  contact: {
    email: "elysassecret@gmail.com",
    endpoint: "https://api.web3forms.com/submit",
    accessKey: "9d4a0f49-f679-4ca7-89fb-eab27e777866",
    subject: "elysasecret.com — partner inquiry"
  },

  /* Two leaderboards, never conflated. Cells are [survival, drone, medical]. */
  board: {
    columns: ["Survival Simulator", "Drone Flyby", "Medical Appointment"],
    boards: {
      dk: {
        caption: "Danish national round — each country is scored as its own competition.",
        rows: [
          {
            place: "1", name: "Elysa's Secret", org: "University of Southern Denmark", highlight: true,
            cells: [{ raw: "1405.256", points: "12.00" }, { raw: "0.263", points: "8.00" }, { raw: "0.822", points: "25.00" }],
            total: "45.00"
          },
          {
            place: "2", name: "Ålle", org: "Technical University of Denmark",
            cells: [{ raw: "968.559", points: "2.00" }, { raw: "0.379", points: "25.00" }, { raw: "0.790", points: "12.00" }],
            total: "39.00"
          },
          {
            place: "3", name: "Powered by Smørrebrød", org: "Technical University of Denmark",
            cells: [{ raw: "43061.384", points: "18.00" }, { raw: "0.314", points: "15.00" }, { raw: "0.781", points: "6.00" }],
            total: "39.00"
          },
          {
            place: "4", name: "Backprop Boys", org: "Technical University of Denmark",
            cells: [{ raw: "48236.876", points: "25.00" }, { raw: "0.307", points: "12.00" }, { raw: "0.749", points: "0.92" }],
            total: "37.92"
          },
          {
            place: "5", name: "CarlN", org: "Technical University of Denmark",
            cells: [{ raw: "1958.138", points: "15.00" }, { raw: "0.156", points: "1.00" }, { raw: "0.803", points: "18.00" }],
            total: "34.00"
          },
          {
            place: "6", name: "Elemental hero", org: "Aalborg University",
            cells: [{ raw: "1024.117", points: "6.00" }, { raw: "0.302", points: "10.00" }, { raw: "0.798", points: "15.00" }],
            total: "31.00"
          },
          {
            place: "7", name: "Lisan al-Gaibs", org: "Technical University of Denmark",
            cells: [{ raw: "821.498", points: "0.88" }, { raw: "0.360", points: "18.00" }, { raw: "0.771", points: "2.00" }],
            total: "20.88"
          }
        ]
      },
      nordic: {
        caption: "Nordic combined — every team from every national round, ranked together.",
        rows: [
          {
            place: "1", name: "Ifftikhar Amiri", org: "Norwegian University of Life Sciences",
            cells: [{ raw: "800.203", points: "0.51" }, { raw: "0.396", points: "18.00" }, { raw: "0.808", points: "18.00" }],
            total: "36.51"
          },
          {
            place: "2", name: "Elysa's Secret", org: "University of Southern Denmark", highlight: true,
            cells: [{ raw: "1405.256", points: "10.00" }, { raw: "0.263", points: "0.97" }, { raw: "0.822", points: "25.00" }],
            total: "35.97"
          },
          {
            place: "3", name: "cosearch", org: "NTNU",
            cells: [{ raw: "766.052", points: "0.44" }, { raw: "0.666", points: "25.00" }, { raw: "0.797", points: "6.00" }],
            total: "31.44"
          },
          {
            place: "4", name: "CarlN", org: "Technical University of Denmark",
            cells: [{ raw: "1958.138", points: "15.00" }, { raw: "0.156", points: "0.83" }, { raw: "0.803", points: "15.00" }],
            total: "30.83"
          },
          {
            place: "5", name: "Backprop Boys", org: "Technical University of Denmark",
            cells: [{ raw: "48236.876", points: "25.00" }, { raw: "0.307", points: "4.00" }, { raw: "0.749", points: "0.69" }],
            total: "29.69"
          },
          {
            place: "6", name: "Powered by Smørrebrød", org: "Technical University of Denmark",
            cells: [{ raw: "43061.384", points: "18.00" }, { raw: "0.314", points: "6.00" }, { raw: "0.781", points: "0.92" }],
            total: "24.92"
          },
          {
            place: "7", name: "Ålle", org: "Technical University of Denmark",
            cells: [{ raw: "968.559", points: "0.79" }, { raw: "0.379", points: "15.00" }, { raw: "0.790", points: "4.00" }],
            total: "19.79"
          }
        ]
      }
    }
  },

  /* Per-task recorded progressions from the competition repository. */
  run: {
    authors: { franek: "Franciszek Kossut" },
    tasks: [
      {
        id: "survival",
        label: "Survival Simulator",
        sub: "4th in Denmark, 12 points. A colony policy tuned with evolutionary search on a bit-exact local simulator, followed by Franciszek's alternative controller breakthrough.",
        points: [
          { value: 308, kind: "local", label: "First smoke test", note: "Initial baseline. Pose tracking was broken and the controller acted on stale observations." },
          { value: 437, kind: "local", label: "Rot-check fix", note: "Fruit of unknown age was skipped entirely. One fix gained +94." },
          { value: 570, kind: "local", label: "Need-based fruit value", note: "Threat gating stopped valuing fruit a predator would reach first." },
          { value: 709, kind: "local", label: "Ripe-only eating, ranked breeding", note: "Restricted diet to ripe fruit and bred from a fitness ranking." },
          { value: 1014, kind: "local", label: "Sprint reserve, spaced camps", note: "Added speed-weighted fitness, sprint reserve, and spaced camp placement." },
          { value: 1239, kind: "local", label: "Occupancy from claims", note: "Tracked camp occupancy from claims instead of positions; switches per agent-minute fell from 9–14 to 3.6.", author: "franek" },
          { value: 1484, kind: "local", label: "Local mean, 40 seeds", note: "Reliable deterministic local mean used to trust evolutionary search.", author: "franek" },
          { value: 1815, kind: "validation", label: "Graded validation", note: "Higher than any local mean — treated as a variance signal rather than final truth.", author: "franek" }
        ],
        evaluated: {
          label: "Final evaluated score",
          value: "1405.256",
          note: "Three games averaged back-to-back: 1319.9, 1298.2, 1599.0."
        }
      },
      {
        id: "drone",
        label: "Drone Flyby",
        sub: "6th in Denmark, 8 points. Four stronger single detectors stalled; pairing two models with disjoint failure classes and matching box conventions produced the real jump.",
        points: [
          { value: 0.035, kind: "validation", label: "Synthetic frames", note: "Objects pasted onto 25 backgrounds; barely detectable." },
          { value: 0.132, kind: "validation", label: "Real object cut-outs", note: "Real object images composited on aerial backgrounds." },
          { value: 0.2365, kind: "validation", label: "Two models, not one", note: "Pairing two detectors failing on different classes produced the first reliable gain." },
          { value: 0.3048, kind: "validation", label: "Separate resolutions", note: "Ran each detector at its own optimal inference resolution." },
          { value: 0.4618, kind: "validation", label: "Box growth toward convention", note: "Expanding tight boxes toward grader convention gained +0.157 in one change." },
          { value: 0.5055, kind: "validation", label: "Box growth & track threshold", note: "Flat 1.3 box-growth factor and lower threshold for starting a new track.", author: "franek" },
          { value: 0.5841, kind: "validation", label: "Camera sweep, five passes", note: "Alternating quadrant and whole-frame views across five inference passes (best run 0.6071).", author: "franek" },
          { value: 0.2630, kind: "evaluated", label: "The unseen flight", note: "Roughly 45% of validation carried over; background overlap with validation limited generalization." }
        ],
        evaluated: {
          label: "Final evaluated score",
          value: "0.263",
          note: "All 249 frames answered on the hidden evaluation flight."
        }
      },
      {
        id: "medical",
        label: "Medical Appointment",
        sub: "1st in Denmark, 25 points. Word timestamps matched to annotator coordinates, a 27B answer pass over numbered transcripts, and three-model medoid evidence voting.",
        points: [
          { value: 0.732, kind: "validation", label: "First working checkpoint", note: "Transcribed audio, answered with a local model, and mapped quoted spans to timestamps." },
          { value: 0.75457, kind: "validation", label: "Dedicated evidence pass", note: "Separated evidence span selection from answering the question." },
          { value: 0.79296, kind: "validation", label: "Moved to rented GPU", note: "Removed local memory and latency bottlenecks." },
          { value: 0.80197, kind: "validation", label: "Matched annotator timing", note: "Aligned word timestamps to the annotators' Whisper setup — the biggest single insight." },
          { value: 0.80939, kind: "validation", label: "Sound-alike drug names", note: "Handled phonetically similar medication names explicitly (+0.0074)." },
          { value: 0.81677, kind: "validation", label: "Re-examining rejected answers", note: "Recovered missed true statements that cost both answer and evidence credit." },
          { value: 0.83079, kind: "validation", label: "Three-model evidence vote", note: "Chose the medoid span across three independent producers; byte-identical across 4 validations." }
        ],
        evaluated: {
          label: "Final evaluated score",
          value: "0.82225",
          note: "0.0085 below best validation on hidden conversations — 1st place in Denmark (25.00 pts)."
        }
      }
    ]
  }
};
