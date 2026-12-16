import { db, projectsTable, experiencesTable } from "@workspace/db";
import { count } from "drizzle-orm";
import { logger } from "../lib/logger";

interface SeedProject {
  name: string;
  url: string;
  category: string;
  description: string;
  featured?: boolean;
}

function mshotUrl(url: string): string {
  return `https://s.wordpress.com/mshots/v1/${encodeURIComponent(url)}?w=800&h=500`;
}

function faviconFor(url: string): string {
  try {
    const host = new URL(url).hostname;
    return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`;
  } catch {
    return "";
  }
}

export const INITIAL_PROJECTS: SeedProject[] = [
  {
    name: "Big Apple Primary Care NYC",
    url: "https://bigappleprimarycarenyc.com/",
    category: "Healthcare",
    description: "Primary care medical practice website serving patients in New York City.",
    featured: true,
  },
  {
    name: "GetDollars",
    url: "https://getdollars.net/",
    category: "Business & Services",
    description: "Innovation hub helping Egyptian businesses and individuals expand globally through exports and e-commerce.",
    featured: true,
  },
  {
    name: "Alreyada Store",
    url: "https://alreyadastore.com/",
    category: "eCommerce",
    description: "Online store for built-in kitchen and home electrical appliances.",
    featured: true,
  },
  {
    name: "FeelGari",
    url: "https://feelgari.com/",
    category: "eCommerce",
    description: "Online retail storefront built for product discovery and seamless shopping.",
  },
  {
    name: "Goat Water",
    url: "https://goat-water.com/",
    category: "eCommerce",
    description: "Brand and product showcase website for Goat Water.",
  },
  {
    name: "HTK International",
    url: "https://htk-international.com/",
    category: "Corporate Websites",
    description: "Corporate website presenting HTK International services and global profile.",
    featured: true,
  },
  {
    name: "Alborno Ascenso",
    url: "https://albornoascenso.com/",
    category: "Corporate Websites",
    description: "Corporate web presence for Alborno Ascenso.",
  },
  {
    name: "HireByOTM",
    url: "https://hirebyotm.com/",
    category: "Business & Services",
    description: "Recruitment and talent platform connecting people and simplifying hiring.",
    featured: true,
  },
  {
    name: "Darwish Afandi",
    url: "https://darwishafandi.com/ar/landing/",
    category: "eCommerce",
    description: "Arabic landing page and brand showcase for Darwish Afandi.",
  },
  {
    name: "ByGush",
    url: "https://bygush.com/",
    category: "Creative & Media",
    description: "Digital brand showcase website for ByGush.",
  },
  {
    name: "Jawad SA",
    url: "https://jawad-sa.com/",
    category: "Corporate Websites",
    description: "Saudi corporate website presenting company offerings and business profile.",
  },
  {
    name: "Versailles Medical Spa",
    url: "https://versaillesmedicalspa.com/",
    category: "Healthcare",
    description: "Luxury medical spa website in Fairfield County offering aesthetic and laser treatments.",
    featured: true,
  },
  {
    name: "Voyara Egypt",
    url: "https://voyaraegypt.com/",
    category: "Travel & Tourism",
    description: "Travel experience website presenting curated tours across Egypt.",
    featured: true,
  },
  {
    name: "UAE GDA Medical Research Center",
    url: "https://uaegda.ae/",
    category: "Healthcare",
    description: "Web platform for a medical research center in the United Arab Emirates.",
    featured: true,
  },
  {
    name: "Eyemoon",
    url: "https://eyemoon.net/",
    category: "Creative & Media",
    description: "Creative brand and digital presence website for Eyemoon.",
  },
  {
    name: "South Europe College",
    url: "https://southeurope.edu.mt/",
    category: "Education",
    description: "Higher education institutional website based in Malta.",
    featured: true,
  },
  {
    name: "Madmoun Law Firm",
    url: "https://madmounlawfirm.com/",
    category: "Business & Services",
    description: "Legal services website serving individual and corporate clients.",
  },
  {
    name: "Americana Careers",
    url: "https://americana-careers.com/",
    category: "Corporate Websites",
    description: "Careers portal website for Americana employment opportunities.",
    featured: true,
  },
  {
    name: "Farah News",
    url: "https://farah.news/",
    category: "Creative & Media",
    description: "Arabic online news and editorial publishing website.",
  },
  {
    name: "AlJawab 24",
    url: "https://www.aljawab24.com/",
    category: "Creative & Media",
    description: "Arabic digital news and media publication portal.",
  },
  {
    name: "MENA Studies",
    url: "https://mena-studies.org/",
    category: "Education",
    description: "Research and regional studies organization website.",
  },
  {
    name: "3ard",
    url: "https://3ard.com/",
    category: "eCommerce",
    description: "Online commercial storefront and product showcase website.",
  },
  {
    name: "FindPlacement",
    url: "https://findplacement.io/",
    category: "Technology & Platforms",
    description: "Product sampling platform connecting brands with verified consumers for measurable growth and insights.",
    featured: true,
  },
  {
    name: "Midocean Video Portal",
    url: "https://video.midocean.ae/",
    category: "Education",
    description: "Educational video and media portal for Midocean.",
  },
  {
    name: "La Beaute SA",
    url: "https://labeaute.sa/",
    category: "eCommerce",
    description: "Beauty and personal care brand website in Saudi Arabia.",
  },
  {
    name: "Brands Marketing EG",
    url: "https://brandsmarketingeg.com/",
    category: "Business & Services",
    description: "Marketing agency website focused on market research and brand strategy in Egypt.",
  },
  {
    name: "Al-Aqsa Clinics",
    url: "https://alaqsaclinics.com/",
    category: "Healthcare",
    description: "Medical clinics website presenting clinical departments and patient services.",
  },
  {
    name: "ElectroPi",
    url: "https://electropi.ai/",
    category: "Technology & Platforms",
    description: "Enterprise AI engineering services website covering custom ML, OCR, computer vision, NLP, and automation.",
    featured: true,
  },
  {
    name: "World Round Travel",
    url: "https://worldround.net/",
    category: "Travel & Tourism",
    description: "Travel agency website showcasing destinations and trip services.",
  },
  {
    name: "Abu Shoka",
    url: "https://abushoka.com/",
    category: "Corporate Websites",
    description: "Corporate business website for Abu Shoka.",
  },
  {
    name: "Midocean University",
    url: "https://midocean.edu.km/",
    category: "Education",
    description: "University institutional website presenting academic programs and admissions.",
    featured: true,
  },
  {
    name: "Sohba UK",
    url: "https://sohba.uk/",
    category: "Business & Services",
    description: "UK-based business and community web presence.",
  },
  {
    name: "Midocean UAE",
    url: "https://midocean.ae/",
    category: "Education",
    description: "Regional educational web presence for Midocean in the UAE.",
  },
  {
    name: "Azab Desert Safari",
    url: "https://azabdesertsafari.com/",
    category: "Travel & Tourism",
    description: "Desert safari tours and excursion booking website.",
  },
  {
    name: "Analyze That",
    url: "https://analyze-that.com/",
    category: "Technology & Platforms",
    description: "Analytics and digital advisory web presence.",
  },
  {
    name: "Mody Egypt Tours",
    url: "https://modyegypttours.com/",
    category: "Travel & Tourism",
    description: "Egyptian tourism website showcasing guided historical tours and itineraries.",
  },
  {
    name: "D-Done Travel Egypt",
    url: "https://d-donetravelegy.com/",
    category: "Travel & Tourism",
    description: "Travel and tour services website operating in Egypt.",
  },
  {
    name: "Arabian Geeks (.com)",
    url: "https://arabiangeeks.com/",
    category: "Technology & Platforms",
    description: "Technology and digital services web platform.",
  },
  {
    name: "Fighterss Agency",
    url: "https://fighterssagency.com/",
    category: "Creative & Media",
    description: "Creative and digital marketing agency website.",
  },
  {
    name: "Healthcare SA",
    url: "https://healthcaresa.net/",
    category: "Healthcare",
    description: "Healthcare services web portal in Saudi Arabia.",
  },
  {
    name: "Perfect Diet KSA",
    url: "https://perfectdietksa.com/",
    category: "Healthcare",
    description: "Nutrition and wellness services website in Saudi Arabia.",
  },
  {
    name: "Branspect",
    url: "https://branspect.com/",
    category: "Creative & Media",
    description: "Full-service digital marketing agency website serving Saudi Arabia and Egypt.",
    featured: true,
  },
  {
    name: "Advanced Pet Clinic",
    url: "https://advpetclinic.com/",
    category: "Healthcare",
    description: "Veterinary clinic website presenting pet care and medical services.",
  },
  {
    name: "Luxor For Tour",
    url: "https://luxorfortour.com/",
    category: "Travel & Tourism",
    description: "Tourism website dedicated to Luxor excursions and Egypt travel packages.",
  },
  {
    name: "RestaurantQR",
    url: "https://restaurantqr.in/",
    category: "Technology & Platforms",
    description: "Digital QR menu and restaurant web platform.",
  },
  {
    name: "Taamenk",
    url: "https://taamenk.com/",
    category: "Business & Services",
    description: "Insurance services and client inquiry website.",
  },
  {
    name: "Octa Develop",
    url: "https://octadevelop.com/",
    category: "Real Estate",
    description: "Real estate development company website showcasing property projects.",
  },
  {
    name: "EduFikra",
    url: "https://edufikra.com/",
    category: "Education",
    description: "Educational platform website supporting learning programs and resources.",
  },
  {
    name: "ESU Saudi Arabia",
    url: "https://esu.sa/",
    category: "Education",
    description: "Educational institution web presence in Saudi Arabia.",
  },
  {
    name: "Retal Developments",
    url: "https://retaldevelopments.com/",
    category: "Real Estate",
    description: "Real estate development portfolio website presenting residential and commercial communities.",
    featured: true,
  },
  {
    name: "Arabian Geeks (.net)",
    url: "https://arabiangeeks.net/",
    category: "Technology & Platforms",
    description: "Technology and web solutions portal for Arabian Geeks.",
  },
  {
    name: "ICIC Midocean",
    url: "https://icic.midocean.ae/",
    category: "Education",
    description: "Academic conference and institutional portal hosted under Midocean.",
  },
  {
    name: "TabLab Creative UK",
    url: "https://tablabcreative.co.uk/",
    category: "Creative & Media",
    description: "UK creative studio website presenting branding and digital design services.",
  },
  {
    name: "Branspect Reality",
    url: "https://branspect.com/reality2/",
    category: "Real Estate",
    description: "Real estate showcase web project built under Branspect.",
  },
  {
    name: "Elyzee (Takbooom)",
    url: "https://takbooom.com/elyzee/",
    category: "Creative & Media",
    description: "Brand campaign and showcase website for Elyzee.",
  },
  {
    name: "TabLab Agency",
    url: "https://www.tablabagency.co/",
    category: "Creative & Media",
    description: "Digital agency portfolio and services website for TabLab Agency.",
  },
  {
    name: "Samovar Carpets",
    url: "https://samovarcarpets.com/",
    category: "eCommerce",
    description: "Online showcase and storefront for Samovar Carpets.",
  },
  {
    name: "Playball Box",
    url: "https://playballbox.com/",
    category: "Technology & Platforms",
    description: "Consumer product sampling and brand engagement web platform.",
  },
  {
    name: "EntireGoods",
    url: "https://entiregoods.com/",
    category: "eCommerce",
    description: "Online retail storefront for consumer goods.",
  },
  {
    name: "DeliverNow",
    url: "https://delivernow.net/",
    category: "Business & Services",
    description: "Delivery and logistics services website.",
  },
  {
    name: "Bastien Booking",
    url: "https://bastienbooking.com/",
    category: "Travel & Tourism",
    description: "Online booking and hospitality website.",
  },
  {
    name: "My Authors Club",
    url: "https://myauthorsclub.com/",
    category: "Creative & Media",
    description: "Publishing and authors community website.",
  },
  {
    name: "Trusted Partners SA",
    url: "https://trusted.sa/",
    category: "Corporate Websites",
    description: "Riyadh-based consulting firm supporting Saudi Vision 2030 across management advisory and cybersecurity.",
    featured: true,
  },
  {
    name: "ArtKontakt Albania",
    url: "https://artkontakt.al/",
    category: "Creative & Media",
    description: "Arts and cultural organization web platform in Albania.",
  },
];

const INITIAL_EXPERIENCES = [
  {
    role: "Senior WordPress & Full-Stack Web Developer",
    company: "International Freelance & Client Partnerships",
    period: "5+ Years Experience",
    summary:
      "End-to-end website design, custom WordPress engineering, and full-stack web delivery for businesses, startups, and agencies across 9+ countries.",
    highlights: [
      "Delivered 105+ completed websites and web projects across corporate, eCommerce, healthcare, education, travel, and real estate sectors.",
      "Collaborated remotely with clients from the United States, Japan, Canada, the United Kingdom, Saudi Arabia, Kuwait, Bahrain, the UAE, and Egypt.",
      "Managed complete development lifecycles including architecture, custom themes and plugins, WooCommerce, WPML multilingual setups, performance optimization, and VPS deployment.",
    ],
    displayOrder: 1,
  },
  {
    role: "WordPress Performance, Security & Infrastructure Specialist",
    company: "Independent Web Consulting",
    period: "Ongoing Practice",
    summary:
      "Technical optimization, hosting administration, and reliable production infrastructure for high-traffic WordPress and Laravel web platforms.",
    highlights: [
      "Optimized Core Web Vitals and PageSpeed scores using WP Rocket, LiteSpeed Cache, image optimization, and technical SEO best practices.",
      "Configured and maintained VPS environments on DigitalOcean and AWS Lightsail, including migrations, DNS, SSL, SMTP, and site security hardening.",
      "Editable entry — open Portfolio Manager anytime to add specific companies, roles, and employment dates.",
    ],
    displayOrder: 2,
  },
];

export async function ensureSeeded(): Promise<void> {
  try {
    const [{ value: projectCount }] = await db
      .select({ value: count() })
      .from(projectsTable);

    if (projectCount === 0) {
      await db.insert(projectsTable).values(
        INITIAL_PROJECTS.map((p, idx) => ({
          name: p.name,
          url: p.url,
          category: p.category,
          description: p.description,
          previewImage: mshotUrl(p.url),
          faviconUrl: faviconFor(p.url),
          featured: Boolean(p.featured),
          displayOrder: idx + 1,
        }))
      );
      logger.info(
        { count: INITIAL_PROJECTS.length },
        "Seeded portfolio projects"
      );
    }

    const [{ value: expCount }] = await db
      .select({ value: count() })
      .from(experiencesTable);

    if (expCount === 0) {
      await db.insert(experiencesTable).values(INITIAL_EXPERIENCES);
      logger.info(
        { count: INITIAL_EXPERIENCES.length },
        "Seeded professional experience entries"
      );
    }
  } catch (err) {
    logger.error({ err }, "Failed to seed portfolio database");
  }
}
