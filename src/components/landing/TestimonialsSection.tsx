import { testimonials } from "@/data/testimonials";

export function TestimonialsSection() {
  if (testimonials.length === 0) return null;

  return (
    <section className="fa-home__section ti-shell" aria-labelledby="members-title">
      <h2 id="members-title">اعضا چی می‌گن؟</h2>
      <ul className="fa-members">
        {testimonials.map(({ id, name, role, country, avatar, text }) => (
          <li key={id}>
            <figure>
              <img src={avatar} alt="" width={480} height={316} loading="lazy" />
              <div>
                <blockquote>«{text}»</blockquote>
                <figcaption>{[name, role, country].filter(Boolean).join("، ")}</figcaption>
              </div>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}
