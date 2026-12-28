// Names for the computer players that fill the seats of an open table (rooms.js, "quick"): short first names, written the
// way people type them.
const FIRST = [
  "Aarav", "Aditi", "Aditya", "Akash", "Aman", "Amit", "Ananya", "Anjali", "Ankit", "Arjun", "Ayesha", "Deepak", "Dev", "Diya", "Farhan", "Gaurav", "Harsh",
  "Imran", "Isha", "Ishaan", "Karan", "Kavya", "Kiran", "Kunal", "Manish", "Megha", "Mohit", "Nandini", "Neha", "Nikhil", "Nisha", "Pooja", "Pranav", "Priya",
  "Rahul", "Raj", "Ravi", "Ritika", "Riya", "Rohan", "Rohit", "Sahil", "Sakshi", "Sameer", "Sandeep", "Shreya", "Simran", "Sneha", "Sonal", "Suresh", "Tanvi",
  "Varun", "Vikram", "Vivek", "Yash", "Zoya", "Alex", "Ben", "Chloe", "Daniel", "Emma", "Leo", "Lucas", "Maya", "Nina", "Omar", "Sara", "Sofia", "Tom",
];
const INITIALS = "ABCDGJKMNPRSTV";

/** A name whose first name nobody in `taken` has, 14 characters at most. */
export function randomName(taken, random = Math.random) {
  const pick = (list) => list[Math.floor(random() * list.length)];
  const used = new Set(taken.map((n) => n.toLowerCase().match(/^\p{L}+/u)?.[0] ?? ""));
  const free = FIRST.filter((n) => !used.has(n.toLowerCase())), first = pick(free.length ? free : FIRST), way = random();
  if (way < 0.56) return first;
  if (way < 0.72) return first.toLowerCase();
  if (way < 0.86) return `${first} ${pick(INITIALS)}`;
  return `${random() < 0.5 ? first : first.toLowerCase()}${random() < 0.4 ? "_" : ""}${10 + Math.floor(random() * 89)}`;
}
