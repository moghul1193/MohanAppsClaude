import type { LibraryItem } from "@/types";

export const seedLibrary: LibraryItem[] = [
  {
    id: "lib-squat",
    title: "How to Squat Properly — Form Tutorial",
    url: "https://www.youtube.com/results?search_query=barbell+squat+form+tutorial",
    type: "Form Tutorial",
    exerciseIds: ["squat-bb"],
    notes: "Search for Squat University or Jeff Nippard tutorials",
    dateAdded: new Date().toISOString()
  },
  {
    id: "lib-deadlift",
    title: "Perfect Deadlift Setup",
    url: "https://www.youtube.com/results?search_query=barbell+deadlift+form+tutorial",
    type: "Form Tutorial",
    exerciseIds: ["deadlift-bb", "rdl-bb"],
    notes: "Hip hinge mastery",
    dateAdded: new Date().toISOString()
  },
  {
    id: "lib-bench",
    title: "Bench Press Form Guide",
    url: "https://www.youtube.com/results?search_query=barbell+bench+press+form",
    type: "Form Tutorial",
    exerciseIds: ["bench-bb", "bench-bb-light"],
    notes: "Scapular retraction is key",
    dateAdded: new Date().toISOString()
  },
  {
    id: "lib-row",
    title: "Bent Over Row Technique",
    url: "https://www.youtube.com/results?search_query=barbell+bent+over+row+form",
    type: "Form Tutorial",
    exerciseIds: ["row-bb"],
    notes: "Keep back flat",
    dateAdded: new Date().toISOString()
  }
];
