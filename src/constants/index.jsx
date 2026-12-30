export const navItems = [
  { label: "about", href: "#about" },
  { label: "work", href: "#work" },
  { label: "projects", href: "#projects" },
  { label: "experience", href: "#experience" },
  { label: "contact", href: "#contact" },
  // Página aparte (HTML estático): aparece cuando hay artículos publicados
  ...(import.meta.env.HAS_BLOG ? [{ label: "blog", href: "/blog/" }] : []),
];
