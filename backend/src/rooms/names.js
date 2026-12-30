// Names for the computer players that fill the seats of an open table (rooms.js, "quick"): short first names, written the
// way people type them.
// In two lists, so that a name fits the avatar beside it.
const FIRST = {
  she: [
    "Aditi", "Ananya", "Anjali", "Ayesha", "Diya", "Isha", "Kavya", "Megha", "Nandini", "Neha", "Nisha", "Pooja", "Priya", "Ritika", "Riya", "Sakshi", "Shreya", "Simran",
    "Sneha", "Sonal", "Tanvi", "Zoya", "Chloe", "Emma", "Maya", "Nina", "Sara", "Sofia",
  ],
  he: [
    "Aarav", "Aditya", "Akash", "Aman", "Amit", "Ankit", "Arjun", "Deepak", "Dev", "Farhan", "Gaurav", "Harsh", "Imran", "Ishaan", "Karan", "Kunal", "Manish", "Mohit",
    "Nikhil", "Pranav", "Rahul", "Raj", "Ravi", "Rohan", "Rohit", "Sahil", "Sameer", "Sandeep", "Suresh", "Varun", "Vikram", "Vivek", "Yash", "Ben", "Daniel", "Leo",
    "Lucas", "Omar", "Tom",
  ],
};
const INITIALS = "ABCDGJKMNPRSTV";

/** A name whose first name nobody in `taken` has, 14 characters at most. `kind`: "she" or "he", or any. */
export function randomName(taken, random = Math.random, kind) {
  const pick = (list) => list[Math.floor(random() * list.length)];
  const used = new Set(taken.map((n) => n.toLowerCase().match(/^\p{L}+/u)?.[0] ?? ""));
  const all = FIRST[kind] ?? [...FIRST.she, ...FIRST.he], free = all.filter((n) => !used.has(n.toLowerCase())), first = pick(free.length ? free : all), way = random();
  if (way < 0.56) return first;
  if (way < 0.72) return first.toLowerCase();
  if (way < 0.86) return `${first} ${pick(INITIALS)}`;
  return `${random() < 0.5 ? first : first.toLowerCase()}${random() < 0.4 ? "_" : ""}${10 + Math.floor(random() * 89)}`;
}
