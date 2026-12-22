export interface Testimonial {
  id: string;
  name: string;
  role: string;
  country: string;
  avatar?: string;
  text: string;
}

// Real quotes only, used with permission. The homepage section stays hidden
// while this list is empty.
export const testimonials: Testimonial[] = [];
