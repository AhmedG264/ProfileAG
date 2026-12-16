import { Router, type IRouter } from "express";
import { db, projectsTable, experiencesTable, contactMessagesTable } from "@workspace/db";
import { asc, desc, eq } from "drizzle-orm";
import {
  ListProjectsQueryParams,
  CreateProjectBody,
  UpdateProjectParams,
  UpdateProjectBody,
  DeleteProjectParams,
  CreateExperienceBody,
  UpdateExperienceParams,
  UpdateExperienceBody,
  DeleteExperienceParams,
  SubmitContactMessageBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

function formatProject(row: typeof projectsTable.$inferSelect) {
  return {
    id: row.id,
    name: row.name,
    url: row.url,
    category: row.category,
    description: row.description,
    previewImage: row.previewImage,
    faviconUrl: row.faviconUrl,
    featured: row.featured,
    displayOrder: row.displayOrder,
    createdAt: row.createdAt.toISOString(),
  };
}

function formatExperience(row: typeof experiencesTable.$inferSelect) {
  return {
    id: row.id,
    role: row.role,
    company: row.company,
    period: row.period,
    summary: row.summary,
    highlights: Array.isArray(row.highlights) ? row.highlights : [],
    displayOrder: row.displayOrder,
    createdAt: row.createdAt.toISOString(),
  };
}

function formatContactMessage(row: typeof contactMessagesTable.$inferSelect) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    subject: row.subject,
    message: row.message,
    createdAt: row.createdAt.toISOString(),
  };
}

function autoPreviewImage(url: string): string {
  return `https://s.wordpress.com/mshots/v1/${encodeURIComponent(url)}?w=800&h=500`;
}

function autoFavicon(url: string): string | null {
  try {
    const host = new URL(url).hostname;
    return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`;
  } catch {
    return null;
  }
}

// GET /api/projects/summary
router.get("/projects/summary", async (req, res) => {
  try {
    const rows = await db.select().from(projectsTable);
    const counts = new Map<string, number>();
    let featuredCount = 0;

    for (const row of rows) {
      counts.set(row.category, (counts.get(row.category) ?? 0) + 1);
      if (row.featured) featuredCount += 1;
    }

    const categoryCounts = Array.from(counts.entries())
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count);

    res.json({
      totalProjects: rows.length,
      featuredCount,
      categoryCounts,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to compute portfolio summary");
    res.status(500).json({ error: "Failed to load portfolio summary" });
  }
});

// GET /api/projects
router.get("/projects", async (req, res) => {
  const parsed = ListProjectsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid query parameters" });
    return;
  }

  try {
    const { category, search } = parsed.data;
    const rows = await db
      .select()
      .from(projectsTable)
      .orderBy(asc(projectsTable.displayOrder), asc(projectsTable.id));

    let filtered = rows;
    if (category && category !== "All") {
      filtered = filtered.filter((p) => p.category === category);
    }
    if (search && search.trim().length > 0) {
      const q = search.trim().toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.url.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }

    res.json(filtered.map(formatProject));
  } catch (err) {
    req.log.error({ err }, "Failed to list projects");
    res.status(500).json({ error: "Failed to list projects" });
  }
});

// POST /api/projects
router.post("/projects", async (req, res) => {
  const parsed = CreateProjectBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid project payload" });
    return;
  }

  try {
    const data = parsed.data;
    const [created] = await db
      .insert(projectsTable)
      .values({
        name: data.name.trim(),
        url: data.url.trim(),
        category: data.category.trim(),
        description: (data.description ?? "").trim(),
        previewImage: data.previewImage ?? autoPreviewImage(data.url.trim()),
        faviconUrl: data.faviconUrl ?? autoFavicon(data.url.trim()),
        featured: data.featured ?? false,
        displayOrder: data.displayOrder ?? 0,
      })
      .returning();

    res.status(201).json(formatProject(created));
  } catch (err) {
    req.log.error({ err }, "Failed to create project");
    res.status(500).json({ error: "Failed to create project" });
  }
});

// PATCH /api/projects/:id
router.patch("/projects/:id", async (req, res) => {
  const paramsParsed = UpdateProjectParams.safeParse({
    id: Number(req.params.id),
  });
  const bodyParsed = UpdateProjectBody.safeParse(req.body);
  if (!paramsParsed.success || !bodyParsed.success) {
    res.status(400).json({ error: "Invalid project update payload" });
    return;
  }

  try {
    const updateValues: Partial<typeof projectsTable.$inferInsert> = {};
    const d = bodyParsed.data;
    if (d.name !== undefined) updateValues.name = d.name.trim();
    if (d.url !== undefined) updateValues.url = d.url.trim();
    if (d.category !== undefined) updateValues.category = d.category.trim();
    if (d.description !== undefined) updateValues.description = d.description.trim();
    if (d.previewImage !== undefined) updateValues.previewImage = d.previewImage;
    if (d.faviconUrl !== undefined) updateValues.faviconUrl = d.faviconUrl;
    if (d.featured !== undefined) updateValues.featured = d.featured;
    if (d.displayOrder !== undefined) updateValues.displayOrder = d.displayOrder;

    const [updated] = await db
      .update(projectsTable)
      .set(updateValues)
      .where(eq(projectsTable.id, paramsParsed.data.id))
      .returning();

    if (!updated) {
      res.status(404).json({ error: "Project not found" });
      return;
    }

    res.json(formatProject(updated));
  } catch (err) {
    req.log.error({ err }, "Failed to update project");
    res.status(500).json({ error: "Failed to update project" });
  }
});

// DELETE /api/projects/:id
router.delete("/projects/:id", async (req, res) => {
  const paramsParsed = DeleteProjectParams.safeParse({
    id: Number(req.params.id),
  });
  if (!paramsParsed.success) {
    res.status(400).json({ error: "Invalid project ID" });
    return;
  }

  try {
    const deleted = await db
      .delete(projectsTable)
      .where(eq(projectsTable.id, paramsParsed.data.id))
      .returning({ id: projectsTable.id });

    if (deleted.length === 0) {
      res.status(404).json({ error: "Project not found" });
      return;
    }

    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete project");
    res.status(500).json({ error: "Failed to delete project" });
  }
});

// GET /api/experiences
router.get("/experiences", async (req, res) => {
  try {
    const rows = await db
      .select()
      .from(experiencesTable)
      .orderBy(asc(experiencesTable.displayOrder), asc(experiencesTable.id));
    res.json(rows.map(formatExperience));
  } catch (err) {
    req.log.error({ err }, "Failed to list experiences");
    res.status(500).json({ error: "Failed to list experiences" });
  }
});

// POST /api/experiences
router.post("/experiences", async (req, res) => {
  const parsed = CreateExperienceBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid experience payload" });
    return;
  }

  try {
    const d = parsed.data;
    const [created] = await db
      .insert(experiencesTable)
      .values({
        role: d.role.trim(),
        company: d.company.trim(),
        period: d.period.trim(),
        summary: d.summary.trim(),
        highlights: d.highlights ?? [],
        displayOrder: d.displayOrder ?? 0,
      })
      .returning();

    res.status(201).json(formatExperience(created));
  } catch (err) {
    req.log.error({ err }, "Failed to create experience");
    res.status(500).json({ error: "Failed to create experience" });
  }
});

// PATCH /api/experiences/:id
router.patch("/experiences/:id", async (req, res) => {
  const paramsParsed = UpdateExperienceParams.safeParse({
    id: Number(req.params.id),
  });
  const bodyParsed = UpdateExperienceBody.safeParse(req.body);
  if (!paramsParsed.success || !bodyParsed.success) {
    res.status(400).json({ error: "Invalid experience update payload" });
    return;
  }

  try {
    const d = bodyParsed.data;
    const updateValues: Partial<typeof experiencesTable.$inferInsert> = {};
    if (d.role !== undefined) updateValues.role = d.role.trim();
    if (d.company !== undefined) updateValues.company = d.company.trim();
    if (d.period !== undefined) updateValues.period = d.period.trim();
    if (d.summary !== undefined) updateValues.summary = d.summary.trim();
    if (d.highlights !== undefined) updateValues.highlights = d.highlights;
    if (d.displayOrder !== undefined) updateValues.displayOrder = d.displayOrder;

    const [updated] = await db
      .update(experiencesTable)
      .set(updateValues)
      .where(eq(experiencesTable.id, paramsParsed.data.id))
      .returning();

    if (!updated) {
      res.status(404).json({ error: "Experience entry not found" });
      return;
    }

    res.json(formatExperience(updated));
  } catch (err) {
    req.log.error({ err }, "Failed to update experience");
    res.status(500).json({ error: "Failed to update experience" });
  }
});

// DELETE /api/experiences/:id
router.delete("/experiences/:id", async (req, res) => {
  const paramsParsed = DeleteExperienceParams.safeParse({
    id: Number(req.params.id),
  });
  if (!paramsParsed.success) {
    res.status(400).json({ error: "Invalid experience ID" });
    return;
  }

  try {
    const deleted = await db
      .delete(experiencesTable)
      .where(eq(experiencesTable.id, paramsParsed.data.id))
      .returning({ id: experiencesTable.id });

    if (deleted.length === 0) {
      res.status(404).json({ error: "Experience entry not found" });
      return;
    }

    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete experience");
    res.status(500).json({ error: "Failed to delete experience" });
  }
});

// GET /api/contact
router.get("/contact", async (req, res) => {
  try {
    const rows = await db
      .select()
      .from(contactMessagesTable)
      .orderBy(desc(contactMessagesTable.createdAt));
    res.json(rows.map(formatContactMessage));
  } catch (err) {
    req.log.error({ err }, "Failed to list contact messages");
    res.status(500).json({ error: "Failed to list contact messages" });
  }
});

// POST /api/contact
router.post("/contact", async (req, res) => {
  const parsed = SubmitContactMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Please fill in all required contact fields" });
    return;
  }

  try {
    const d = parsed.data;
    const [created] = await db
      .insert(contactMessagesTable)
      .values({
        name: d.name.trim(),
        email: d.email.trim(),
        subject: d.subject.trim(),
        message: d.message.trim(),
      })
      .returning();

    res.status(201).json(formatContactMessage(created));
  } catch (err) {
    req.log.error({ err }, "Failed to save contact message");
    res.status(500).json({ error: "Failed to save contact message" });
  }
});

export default router;
