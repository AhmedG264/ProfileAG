import { useState, useEffect, type ReactNode } from "react";
import { motion, MotionConfig } from "framer-motion";
import { Link } from "wouter";
import { useForm } from "react-hook-form";
import { Form } from "@/components/ui/form";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListProjects,
  useGetPortfolioSummary,
  useListExperiences,
  useSubmitContactMessage,
  getListContactMessagesQueryKey,
  type ContactMessageInput,
  type Project,
} from "@workspace/api-client-react";
import {
  ArrowUpRight,
  ArrowDown,
  CodeXml,
  Layers,
  Database,
  Gauge,
  Server,
  Menu,
  X,
  Globe,
  Mouse,
  Send,
  MessageSquare,
  GraduationCap,
} from "lucide-react";
import { SiWordpress, SiPhp, SiLaravel, SiGithub } from "react-icons/si";
import { Markets } from "../Markets";
import { categories, Modal, Status } from "../Shared";
const img = import.meta.env.BASE_URL + "images/",
  profile = img + "profile.jpg",
  external = { target: "_blank", rel: "noopener noreferrer" };
const skills = [
  [
    "WordPress Development",
    "WordPress Development, Elementor, Elementor Pro, Gutenberg, Custom WordPress Themes, Custom WordPress Plugins, Advanced Custom Fields (ACF), WooCommerce, WPML, REST API Integration, Custom Post Types",
  ],
  [
    "Frontend Development",
    "HTML5, CSS3, JavaScript, Bootstrap, Responsive Web Design, CSS Animations",
  ],
  [
    "Backend Development",
    "PHP, Laravel, MySQL, Database Management, API Development, Third-Party Integrations",
  ],
  [
    "Performance & Optimization",
    "Website Speed Optimization, Core Web Vitals, PageSpeed Optimization, WP Rocket, LiteSpeed Cache, Image Optimization, SEO Technical Optimization",
  ],
  [
    "Hosting & Infrastructure",
    "VPS Management, DigitalOcean, AWS Lightsail, Website Migration, DNS Management, SSL Configuration, SMTP Configuration, Website Security",
  ],
] as const;
const certs = [
  [
    "Egypt FWD – Web Development Challenger Track",
    "cert-egypt-fwd.jpg",
    "Certificate of Completion · Issued March 2022 · Sponsored by the Ministry of Communications and Information Technology, Egypt · Powered by ITIDA and Udacity",
  ],
  [
    "PHP Laravel Training",
    "cert-php-laravel.png",
    "Completed online training in PHP Laravel.",
  ],
  [
    "Laravel – Certificate of Completion",
    "cert-laravel-teracourses.jpg",
    "Course: Laravel · Presented June 15, 2022 · TeraCourses · Certificate ID: C-622144",
  ],
] as const;
function Section({ id, children }: { id: string; children: ReactNode }) {
  return (
    <motion.section
      id={id}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
    >
      <small>{id}</small>
      {children}
    </motion.section>
  );
}
function Card({ p }: { p: Project }) {
  const [failed, F] = useState(false),
    [missing, M] = useState(false),
    domain = p.url.replace(/^https?:\/\/(www\.)?/, "").split("/")[0];
  return (
    <article className="panel" data-testid={"project-" + p.id}>
      <div className="preview">
        {p.previewImage && !failed ? (
          <img
            loading="lazy"
            src={p.previewImage}
            alt={p.name}
            onError={() => F(true)}
          />
        ) : (
          <>
            <span />
            {missing ? (
              <Globe />
            ) : (
              <img
                loading="lazy"
                width="36"
                alt=""
                src={p.faviconUrl || `https://${domain}/favicon.ico`}
                onError={() => M(true)}
              />
            )}
            <b>{domain}</b>
            <span className="tag">{p.category}</span>
          </>
        )}
      </div>
      <span className="tag">{p.category}</span>
      <h3>{p.name}</h3>
      {domain}
      <p>{p.description}</p>
      <a
        className="row"
        href={/^https?:\/\//.test(p.url) ? p.url : "https://" + p.url}
        {...external}
      >
        Visit Website <ArrowUpRight size={17} />
      </a>
    </article>
  );
}
function Projects() {
  const q = useListProjects(),
    s = useGetPortfolioSummary(),
    [cat, C] = useState("All"),
    [term, T] = useState(""),
    [limit, L] = useState(6);
  const results = (q.data || [])
    .filter(
      (p) =>
        (cat === "All" || p.category === cat) &&
        [p.name, p.url, p.description]
          .join(" ")
          .toLowerCase()
          .includes(term.trim().toLowerCase()),
    )
    .sort((a, b) => Number(b.featured) - Number(a.featured));
  return (
    <>
      <h2>Featured Projects</h2>
      <p>
        64+ featured projects from 105+ delivered worldwide.{" "}
        <Link href="/manage">+ Add project</Link>
      </p>
      <input
        type="search"
        aria-label="Search projects"
        placeholder="Search by name, domain or description"
        value={term}
        onChange={(e) => {
          T(e.target.value);
          L(6);
        }}
      />
      <div className="row filters">
        {[
          "All",
          ...new Set([...categories, ...(q.data || []).map((p) => p.category)]),
        ].map((c) => (
          <button
            key={c}
            aria-pressed={cat === c}
            onClick={() => {
              C(c);
              L(6);
            }}
          >
            {c}{" "}
            {c === "All"
              ? s.data?.totalProjects
              : s.data?.categoryCounts.find((a) => a.category === c)?.count}
          </button>
        ))}
      </div>
      <Status q={q} />
      {!!q.data?.length && !results.length && (
        <button
          onClick={() => {
            T("");
            C("All");
          }}
        >
          No matching projects · Clear filters
        </button>
      )}
      <div className="cards">
        {results.slice(0, limit).map((p) => (
          <Card key={p.id + (p.previewImage || "")} p={p} />
        ))}
      </div>
      {results.length > limit && (
        <button style={{ marginTop: 24 }} onClick={() => L(limit + 6)}>
          Show more ({results.length - limit} remaining) <ArrowDown size={16} />
        </button>
      )}
    </>
  );
}
function Contact() {
  const form = useForm<ContactMessageInput>({
      defaultValues: { name: "", email: "", subject: "", message: "" },
    }),
    submit = useSubmitContactMessage(),
    client = useQueryClient();
  return (
    <div className="split">
      <div>
        <h2>Have a Project in Mind?</h2>
        <p>
          Let's work together to build something exceptional. Whether you need a
          professional website, a custom WordPress solution, or a complete web
          development project, I'm ready to help.
        </p>
        <p>Explore my development work and repositories on GitHub.</p>
        <div className="row">
          <a className="btn" href="https://github.com/AhmedG264" {...external}>
            <SiGithub /> GitHub
          </a>
          <a className="btn" href="https://dev-ahmed.online/" {...external}>
            Personal Website <ArrowUpRight size={16} />
          </a>
        </div>
      </div>
      {submit.isSuccess ? (
        <div className="panel" role="status">
          <h3>Message sent. Thank you!</h3>
          <button onClick={() => submit.reset()}>Send another message</button>
        </div>
      ) : (
        <Form {...form}>
          <form
            className="panel"
            onSubmit={form.handleSubmit((data) =>
              submit.mutate(
                { data },
                {
                  onSuccess: () => {
                    form.reset();
                    client.invalidateQueries({
                      queryKey: getListContactMessagesQueryKey(),
                    });
                  },
                },
              ),
            )}
          >
            {(["name", "email", "subject", "message"] as const).map((k) => (
              <label key={k}>
                {k}
                {k === "message" ? (
                  <textarea rows={5} required {...form.register(k)} />
                ) : (
                  <input
                    required
                    type={k === "email" ? "email" : "text"}
                    {...form.register(k)}
                  />
                )}
              </label>
            ))}
            {submit.isError && (
              <p role="alert">Message not sent. Please try again.</p>
            )}
            <button disabled={submit.isPending} className="solid">
              {submit.isPending ? "Sending…" : "Send Message"}{" "}
              <Send size={17} />
            </button>
          </form>
        </Form>
      )}
    </div>
  );
}
const links = [
  "Home",
  "About",
  "Skills",
  "Experience",
  "Projects",
  "Certifications",
];
export default function Home() {
  const [menu, setMenu] = useState(false),
    [active, A] = useState("Home"),
    [cert, S] = useState<(typeof certs)[number] | null>(null),
    q = useListExperiences();
  useEffect(() => {
    function update() {
      A(
        links
          .filter(
            (n) =>
              (document.getElementById(n.toLowerCase())?.getBoundingClientRect()
                .top ?? 999) < 200,
          )
          .pop() || "Home",
      );
    }
    window.addEventListener("scroll", update);
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <MotionConfig reducedMotion="user">
      <header>
        <nav>
          <a href="#home" className="brand">
            <CodeXml size={34} strokeWidth={2.6} />
            <span>
              Ahmed<em>.</em>
            </span>
          </a>
          <div className={"links " + (menu ? "open" : "")}>
            {links.map((n) => (
              <a
                key={n}
                className={active === n ? "active" : ""}
                href={"#" + n.toLowerCase()}
                onClick={() => setMenu(false)}
              >
                {n}
              </a>
            ))}
          </div>
          <a className="btn" href="#contact" onClick={() => setMenu(false)}>
            Let's Talk <ArrowUpRight size={17} />
          </a>
          <button
            className="menu"
            aria-label="Toggle menu"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </nav>
      </header>
      <main>
        <section className="hero" id="home">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            <span className="available">Available for work</span>
            <h1>
              <span className="hello">Hi, I'm </span>Ahmed Gamal
              <br />
              <em>Mohamed</em>
            </h1>
            <div className="role">
              Senior WordPress Developer <em>&amp;</em> Web Developer
            </div>
            <div className="stats">
              <div>
                <b>
                  5<em>+</em>
                </b>
                Years of Experience
              </div>
              <div>
                <b>
                  105<em>+</em>
                </b>
                Projects Delivered
              </div>
              <div>
                <b>
                  9<em>+</em>
                </b>
                Countries Served
              </div>
            </div>
            <div className="row">
              <a href="#projects" className="btn solid">
                Explore My Work <ArrowDown size={18} />
              </a>
              <a className="btn" href="#contact">
                Let's Talk <MessageSquare size={18} />
              </a>
            </div>
          </motion.div>
          <div className="portrait">
            <img src={profile} alt="Ahmed Gamal Mohamed" />
            {[SiWordpress, CodeXml, SiPhp, SiLaravel].map((Icon, i) => (
              <motion.span
                key={i}
                className="orbit"
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.12 * i }}
              >
                <Icon />
              </motion.span>
            ))}
          </div>
          <a href="#about" className="scroll row">
            <Mouse size={18} /> Scroll down
          </a>
        </section>
        <Section id="about">
          <div className="split">
            <div>
              <h2>About Me</h2>
              <p>
                I'm Ahmed Gamal Mohamed, a full-stack web developer with over
                five years of professional experience specializing in WordPress
                and modern web technologies.
              </p>
              <p>
                I've delivered 105+ web projects across industries and
                international markets, from business websites and landing pages
                to multilingual sites, eCommerce stores and educational
                platforms.
              </p>
              <p>
                I build custom WordPress websites and web solutions with a focus
                on performance, user experience, scalability and clean
                development practices.
              </p>
            </div>
            <img className="about" src={profile} alt="Ahmed Gamal Mohamed" />
          </div>
        </Section>
        <Section id="skills">
          <h2>Technical Skills</h2>
          <div className="cards">
            {skills.map(([name, text], i) => {
              const Icon = [Layers, CodeXml, Database, Gauge, Server][i]!;
              return (
                <article className="panel" key={name}>
                  <Icon />
                  <h3>{name}</h3>
                  {text.split(", ").map((t) => (
                    <span key={t} className="tag">
                      {t}
                    </span>
                  ))}
                </article>
              );
            })}
          </div>
        </Section>
        <Section id="experience">
          <h2>Professional Experience</h2>
          <Status q={q} />
          {q.data?.map((e) => (
            <article key={e.id} className="timeline">
              <small>{e.period}</small>
              <h3>
                {e.role} · {e.company}
              </h3>
              <p>{e.summary}</p>
              <ul>
                {e.highlights.map((h, i) => (
                  <li key={i}>— {h}</li>
                ))}
              </ul>
            </article>
          ))}
          <Link href="/manage#experience">+ Add or edit experience</Link>
        </Section>
        <Section id="projects">
          <Projects />
        </Section>
        <Section id="international">
          <Markets />
        </Section>
        <Section id="certifications">
          <h2>Certifications &amp; Education</h2>
          <div className="cards gallery">
            {certs.map((c) => (
              <button key={c[1]} className="panel" onClick={() => S(c)}>
                <img loading="lazy" src={img + c[1]} alt={c[0]} />
                {c[0]} <ArrowUpRight style={{ display: "inline" }} />
              </button>
            ))}
            <article className="panel">
              <GraduationCap />
              <h3>Additional Education</h3>Udacity – Web Development Certificate
            </article>
          </div>
          {cert && (
            <Modal light close={() => S(null)}>
              <img src={img + cert[1]} alt={cert[0]} />
              <h3>{cert[0]}</h3>
              <p>{cert[2]}</p>
            </Modal>
          )}
        </Section>
        <Section id="contact">
          <Contact />
        </Section>
      </main>
      <footer>
        © Ahmed Gamal Mohamed<Link href="/manage">Portfolio Manager</Link>
      </footer>
    </MotionConfig>
  );
}
