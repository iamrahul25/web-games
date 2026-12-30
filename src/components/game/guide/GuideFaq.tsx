/** The questions, all closed at first. The answers are in the page all the same, so search engines read them. */
export default function GuideFaq({ faq }: { faq: { q: string; a: string }[] }) {
  return (
    <div className="grid items-start gap-3 lg:grid-cols-2">
      {faq.map((f) => (
        <details key={f.q} className="home-card home-faq group rounded-xl border">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-xl px-4 py-3.5 font-semibold focus-visible:outline-2 focus-visible:outline-[#1072ED] [&::-webkit-details-marker]:hidden">
            <h3>{f.q}</h3>
            <span aria-hidden className="guide-title text-2xl leading-none transition group-open:rotate-45">
              +
            </span>
          </summary>
          <p className="home-faq-a home-sub px-4 pb-4 leading-relaxed">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
