export interface Testimonial {
  id: string;
  name: string;
  role?: string;
  country: string;
  avatar: string;
  text: string;
}

// Real quotes only, used with permission. The homepage section stays hidden
// while this list is empty. Farhad and Mohammad say these in public/home/intro-v9.mp4,
// and Reza in an earlier cut of that film.
export const testimonials: Testimonial[] = [
  {
    id: "farhad",
    name: "فرهاد",
    role: "برنامه‌نویس",
    country: "سوئد",
    avatar: "/home/member-farhad.jpg",
    text: "من کسی بودم که وبینارهای تک ایمیگرنتس رو داخل ایران می‌دیدم. الان خودم داخل تک ایمیگرنتس وبینار دارم.",
  },
  {
    id: "reza",
    name: "رضا",
    country: "هلند",
    avatar: "/home/member-reza.jpg",
    text: "موقع مهاجرت خیلی به دردم خورد وبینارهای تک ایمیگرنتس.",
  },
  {
    id: "mohammad",
    name: "محمد",
    role: "بک‌اند دولوپر",
    country: "سوئد",
    avatar: "/home/member-mohammad.jpg",
    text: "ویدیوهای تک ایمیگرنتس واقعاً خیلی به من کمک کرد.",
  },
];
