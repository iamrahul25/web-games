import { categoryPath } from "../category-pages";
import type { RichGuide } from "./types";

const city = (name: string, price: string) => ({ art: name, name, note: price });

/** Prices and names are those of public/business-tycoon/engine.js. */
export const businessTycoon: RichGuide = {
  art: "/business-tycoon/guide-art.svg",
  hero: ["#8a1450", "#3a0726"],
  players: { min: 2, max: 4, faces: ["Meera", "Bunty", "Lalita", "Kabir"], note: "People, bots or both" },
  single: "You against 1 to 3 bots",
  multi: "Online or on one device",
  levels: { label: "Bot levels", value: "5 levels", note: "Easy to Adaptive" },
  types: [
    { name: "Board", href: categoryPath("board-games") },
    { name: "Strategy", href: "/?category=strategy#games" },
  ],
  modes: [
    { icon: "globe", color: "#1072ed", title: "Play online", players: "4 at the table", text: "Get a seat at an open table. Computer players fill the free seats, so you never wait long." },
    { icon: "friends", color: "#c2255c", title: "Play with friends", players: "2 to 4 players", text: "Create a room and send the link or the code. Everyone plays on their own device." },
    { icon: "bot", color: "#7c3aed", title: "Play against bots", players: "Single player", text: "Easy, Medium, Hard, Elite, or Adaptive, which follows how well you play." },
    { icon: "device", color: "#0f766e", title: "Share one device", players: "2 to 4 players", text: "Pass one phone, tablet or laptop round the table. Bots can join in as well." },
  ],
  stepIcons: ["play", "dice", "art:Jaipur", "hotel", "trade", "crown"],
  featureIcons: ["globe", "friends", "bot", "art:Mumbai", "gavel", "trade", "art:Kismat", "clock", "star", "save"],
  tipIcons: ["art:Patna", "search", "hotel", "art:Jail", "gavel"],
  world: {
    title: "The 20 cities on the board",
    text: "Seven regions, from the cheapest to the dearest. Own every city of a region to double its rent and start building. The four transport lines are for sale too.",
    groups: [
      { name: "Ganga plains", color: "#b0693c", items: [city("Patna", "₹800"), city("Lucknow", "₹1,000"), city("Varanasi", "₹1,200")] },
      { name: "Rajasthan", color: "#ee5d9f", items: [city("Udaipur", "₹1,400"), city("Jodhpur", "₹1,500"), city("Jaipur", "₹1,800")] },
      { name: "The hills", color: "#49aee6", items: [city("Shimla", "₹2,000"), city("Darjeeling", "₹2,100"), city("Srinagar", "₹2,400")] },
      { name: "The coast", color: "#17a596", items: [city("Kochi", "₹2,600"), city("Vizag", "₹2,700"), city("Goa", "₹3,000")] },
      { name: "Rising cities", color: "#f28a24", items: [city("Ahmedabad", "₹3,200"), city("Pune", "₹3,300"), city("Hyderabad", "₹3,600")] },
      { name: "Big metros", color: "#dd3d3d", items: [city("Kolkata", "₹3,800"), city("Chennai", "₹4,000"), city("Bengaluru", "₹4,400")] },
      { name: "Twin capitals", color: "#5a49cf", items: [city("Delhi", "₹5,000"), city("Mumbai", "₹6,000")] },
      { name: "Transport", color: "#5d6b78", items: [city("Railways", "₹2,000"), city("Roadways", "₹2,000"), city("Airways", "₹2,000"), city("Shipping", "₹2,000")] },
    ],
  },
};
