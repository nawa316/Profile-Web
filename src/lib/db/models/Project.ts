import pool from '../config';
import {
  PMProject,
  PMField,
  PMView,
  PMItem,
  PMComment,
  PMProjectDetail,
  CreatePMProjectInput,
  UpdatePMProjectInput,
  CreatePMFieldInput,
  UpdatePMFieldInput,
  CreatePMViewInput,
  UpdatePMViewInput,
  CreatePMItemInput,
  UpdatePMItemInput,
  PMFieldOption,
  PMIterationOption,
  PMProjectTemplate,
  PMTaskBucket,
  PMDisplayTask,
  PMDisplayProjectSummary,
  PMDisplayFeed,
} from '../../types';
import { AppError } from '../errors';

const globalForPmSchema = globalThis as unknown as {
  pmSchemaEnsured?: boolean;
  pmSchemaPromise?: Promise<void> | null;
};

function formatDateOffset(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString().split('T')[0];
}

export async function ensureProjectSchema(): Promise<void> {
  if (globalForPmSchema.pmSchemaEnsured) return;
  if (globalForPmSchema.pmSchemaPromise) return globalForPmSchema.pmSchemaPromise;

  globalForPmSchema.pmSchemaPromise = (async () => {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS pm_projects (
          id SERIAL PRIMARY KEY,
          title VARCHAR(255) NOT NULL,
          description TEXT DEFAULT '',
          readme TEXT DEFAULT '',
          status VARCHAR(20) DEFAULT 'open' CHECK (status IN ('open', 'closed')),
          visibility VARCHAR(20) DEFAULT 'private' CHECK (visibility IN ('private', 'public')),
          icon VARCHAR(50) DEFAULT 'table',
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS pm_fields (
          id SERIAL PRIMARY KEY,
          project_id INTEGER NOT NULL REFERENCES pm_projects(id) ON DELETE CASCADE,
          name VARCHAR(100) NOT NULL,
          field_type VARCHAR(30) NOT NULL CHECK (field_type IN ('single_select', 'text', 'number', 'date', 'iteration')),
          is_system BOOLEAN DEFAULT FALSE,
          options JSONB DEFAULT '[]'::jsonb,
          position INTEGER DEFAULT 0,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS pm_views (
          id SERIAL PRIMARY KEY,
          project_id INTEGER NOT NULL REFERENCES pm_projects(id) ON DELETE CASCADE,
          name VARCHAR(100) NOT NULL,
          layout VARCHAR(20) NOT NULL DEFAULT 'table' CHECK (layout IN ('table', 'board', 'roadmap')),
          filter_query TEXT DEFAULT '',
          group_by_field_id INTEGER REFERENCES pm_fields(id) ON DELETE SET NULL,
          sort_field VARCHAR(100),
          sort_direction VARCHAR(10) DEFAULT 'asc' CHECK (sort_direction IN ('asc', 'desc')),
          visible_fields JSONB DEFAULT '[]'::jsonb,
          roadmap_start_field_id INTEGER REFERENCES pm_fields(id) ON DELETE SET NULL,
          roadmap_end_field_id INTEGER REFERENCES pm_fields(id) ON DELETE SET NULL,
          roadmap_zoom VARCHAR(20) DEFAULT 'month' CHECK (roadmap_zoom IN ('month', 'quarter', 'year')),
          position INTEGER DEFAULT 0,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS pm_items (
          id SERIAL PRIMARY KEY,
          project_id INTEGER NOT NULL REFERENCES pm_projects(id) ON DELETE CASCADE,
          item_number INTEGER NOT NULL,
          title VARCHAR(500) NOT NULL,
          body TEXT DEFAULT '',
          item_type VARCHAR(20) DEFAULT 'draft' CHECK (item_type IN ('draft', 'issue', 'pr')),
          state VARCHAR(20) DEFAULT 'open' CHECK (state IN ('open', 'closed')),
          assignees JSONB DEFAULT '[]'::jsonb,
          labels JSONB DEFAULT '[]'::jsonb,
          field_values JSONB DEFAULT '{}'::jsonb,
          position DOUBLE PRECISION DEFAULT 0,
          archived BOOLEAN DEFAULT FALSE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS pm_comments (
          id SERIAL PRIMARY KEY,
          item_id INTEGER NOT NULL REFERENCES pm_items(id) ON DELETE CASCADE,
          author VARCHAR(100) DEFAULT 'Admin',
          body TEXT NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX IF NOT EXISTS idx_pm_fields_project ON pm_fields(project_id, position);
      CREATE INDEX IF NOT EXISTS idx_pm_views_project ON pm_views(project_id, position);
      CREATE INDEX IF NOT EXISTS idx_pm_items_project ON pm_items(project_id, position);
      CREATE INDEX IF NOT EXISTS idx_pm_items_archived ON pm_items(project_id, archived);
      CREATE INDEX IF NOT EXISTS idx_pm_comments_item ON pm_comments(item_id, created_at);
    `);
    globalForPmSchema.pmSchemaEnsured = true;
  })().catch((err) => {
    globalForPmSchema.pmSchemaPromise = null;
    throw err;
  });

  return globalForPmSchema.pmSchemaPromise;
}

const DEFAULT_STATUS_OPTIONS: PMFieldOption[] = [
  { id: 'status_todo', name: 'Todo', color: 'GREEN', description: "This item hasn't been started" },
  { id: 'status_in_progress', name: 'In Progress', color: 'YELLOW', description: 'This is actively being worked on' },
  { id: 'status_done', name: 'Done', color: 'PURPLE', description: 'This has been completed' },
];

const KANBAN_STATUS_OPTIONS: PMFieldOption[] = [
  { id: 'status_backlog', name: 'Backlog', color: 'GRAY', description: 'Ideas and upcoming tasks' },
  { id: 'status_ready', name: 'Ready', color: 'BLUE', description: 'Ready to be picked up' },
  { id: 'status_in_progress', name: 'In Progress', color: 'YELLOW', description: 'Actively being worked on' },
  { id: 'status_in_review', name: 'In Review', color: 'ORANGE', description: 'Waiting for review or QA' },
  { id: 'status_done', name: 'Done', color: 'PURPLE', description: 'Completed work' },
];

const PRIORITY_OPTIONS: PMFieldOption[] = [
  { id: 'prio_p0', name: 'P0', color: 'RED', description: 'Critical / Urgent' },
  { id: 'prio_p1', name: 'P1', color: 'ORANGE', description: 'High priority' },
  { id: 'prio_p2', name: 'P2', color: 'YELLOW', description: 'Normal priority' },
];

const SIZE_OPTIONS: PMFieldOption[] = [
  { id: 'size_xs', name: 'XS', color: 'GREEN' },
  { id: 'size_s', name: 'S', color: 'BLUE' },
  { id: 'size_m', name: 'M', color: 'YELLOW' },
  { id: 'size_l', name: 'L', color: 'ORANGE' },
  { id: 'size_xl', name: 'XL', color: 'RED' },
];

function getDefaultIterations(): PMIterationOption[] {
  return [
    { id: 'iter_1', title: 'Sprint 1', start_date: formatDateOffset(-7), duration: 14 },
    { id: 'iter_2', title: 'Sprint 2', start_date: formatDateOffset(7), duration: 14 },
    { id: 'iter_3', title: 'Sprint 3', start_date: formatDateOffset(21), duration: 14 },
  ];
}

export class ProjectModel {
  static async findAll(status?: string): Promise<PMProject[]> {
    await ensureProjectSchema();

    const params: unknown[] = [];
    let whereClause = '';
    if (status === 'open' || status === 'closed') {
      whereClause = 'WHERE p.status = $1';
      params.push(status);
    }

    const query = `
      SELECT
        p.*,
        COALESCE(COUNT(i.id) FILTER (WHERE i.archived = FALSE), 0)::int AS item_count,
        COALESCE(COUNT(i.id) FILTER (WHERE i.archived = FALSE AND i.state = 'open'), 0)::int AS open_item_count,
        COALESCE(COUNT(i.id) FILTER (WHERE i.archived = FALSE AND i.state = 'closed'), 0)::int AS done_item_count
      FROM pm_projects p
      LEFT JOIN pm_items i ON i.project_id = p.id
      ${whereClause}
      GROUP BY p.id
      ORDER BY p.updated_at DESC, p.created_at DESC
    `;

    const result = await pool.query<PMProject>(query, params);
    return result.rows;
  }

  static async findDetailById(id: number): Promise<PMProjectDetail | null> {
    await ensureProjectSchema();

    // Run sequentially to avoid grabbing 3-4 simultaneous connections per page load
    const projectRes = await pool.query<PMProject>(
      'SELECT * FROM pm_projects WHERE id = $1',
      [id]
    );
    if (projectRes.rows.length === 0) return null;

    const fieldsRes = await pool.query<PMField>(
      'SELECT * FROM pm_fields WHERE project_id = $1 ORDER BY position ASC, id ASC',
      [id]
    );
    const viewsRes = await pool.query<PMView>(
      'SELECT * FROM pm_views WHERE project_id = $1 ORDER BY position ASC, id ASC',
      [id]
    );
    const itemsRes = await pool.query<PMItem>(
      `SELECT i.*, COALESCE(c.cnt, 0)::int AS comment_count
       FROM pm_items i
       LEFT JOIN (
         SELECT item_id, COUNT(*)::int AS cnt FROM pm_comments GROUP BY item_id
       ) c ON c.item_id = i.id
       WHERE i.project_id = $1 AND i.archived = FALSE
       ORDER BY i.position ASC, i.id ASC`,
      [id]
    );

    return {
      project: projectRes.rows[0],
      fields: fieldsRes.rows,
      views: viewsRes.rows,
      items: itemsRes.rows,
    };
  }

  static async create(input: CreatePMProjectInput): Promise<PMProjectDetail> {
    await ensureProjectSchema();

    if (!input.title || !input.title.trim()) {
      throw new AppError('Project title is required', 400);
    }

    const template: PMProjectTemplate = input.template || 'table';
    const iconMap: Record<PMProjectTemplate, string> = {
      table: 'table',
      board: 'board',
      roadmap: 'roadmap',
      kanban: 'board',
      team_planning: 'sprint',
      feature_release: 'rocket',
      bug_tracker: 'bug',
    };

    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const defaultReadme =
        input.readme ||
        `# ${input.title.trim()}\n\n${input.description || 'Manage tasks, track progress across Table, Board, and Roadmap views.'}\n\n## Workflow\n- **Todo / Backlog**: Planned items waiting to start\n- **In Progress**: Currently being worked on\n- **Done**: Completed tasks`;

      const projectRes = await client.query<PMProject>(
        `INSERT INTO pm_projects (title, description, readme, icon)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [
          input.title.trim(),
          input.description?.trim() || '',
          defaultReadme,
          iconMap[template] || 'table',
        ]
      );
      const project = projectRes.rows[0];

      // Create fields according to template
      const statusOptions =
        template === 'kanban' || template === 'feature_release'
          ? KANBAN_STATUS_OPTIONS
          : DEFAULT_STATUS_OPTIONS;

      const statusFieldRes = await client.query<PMField>(
        `INSERT INTO pm_fields (project_id, name, field_type, is_system, options, position)
         VALUES ($1, 'Status', 'single_select', TRUE, $2::jsonb, 0)
         RETURNING *`,
        [project.id, JSON.stringify(statusOptions)]
      );
      const statusField = statusFieldRes.rows[0];

      const priorityFieldRes = await client.query<PMField>(
        `INSERT INTO pm_fields (project_id, name, field_type, is_system, options, position)
         VALUES ($1, 'Priority', 'single_select', FALSE, $2::jsonb, 1)
         RETURNING *`,
        [project.id, JSON.stringify(PRIORITY_OPTIONS)]
      );
      const priorityField = priorityFieldRes.rows[0];

      const sizeFieldRes = await client.query<PMField>(
        `INSERT INTO pm_fields (project_id, name, field_type, is_system, options, position)
         VALUES ($1, 'Size', 'single_select', FALSE, $2::jsonb, 2)
         RETURNING *`,
        [project.id, JSON.stringify(SIZE_OPTIONS)]
      );
      const sizeField = sizeFieldRes.rows[0];

      const startDateRes = await client.query<PMField>(
        `INSERT INTO pm_fields (project_id, name, field_type, is_system, options, position)
         VALUES ($1, 'Start date', 'date', FALSE, '[]'::jsonb, 3)
         RETURNING *`,
        [project.id]
      );
      const startDateField = startDateRes.rows[0];

      const targetDateRes = await client.query<PMField>(
        `INSERT INTO pm_fields (project_id, name, field_type, is_system, options, position)
         VALUES ($1, 'Target date', 'date', FALSE, '[]'::jsonb, 4)
         RETURNING *`,
        [project.id]
      );
      const targetDateField = targetDateRes.rows[0];

      const fields: PMField[] = [
        statusField,
        priorityField,
        sizeField,
        startDateField,
        targetDateField,
      ];

      let iterationField: PMField | null = null;
      if (template === 'team_planning' || template === 'feature_release' || template === 'kanban') {
        const iterRes = await client.query<PMField>(
          `INSERT INTO pm_fields (project_id, name, field_type, is_system, options, position)
           VALUES ($1, 'Iteration', 'iteration', FALSE, $2::jsonb, 5)
           RETURNING *`,
          [project.id, JSON.stringify(getDefaultIterations())]
        );
        iterationField = iterRes.rows[0];
        fields.push(iterationField);
      }

      const defaultVisibleFields = [
        'assignees',
        `field:${statusField.id}`,
        `field:${priorityField.id}`,
        `field:${sizeField.id}`,
        'labels',
        `field:${targetDateField.id}`,
      ];
      if (iterationField) {
        defaultVisibleFields.push(`field:${iterationField.id}`);
      }

      const boardVisibleFields = [
        `field:${priorityField.id}`,
        `field:${sizeField.id}`,
        'labels',
        `field:${targetDateField.id}`,
      ];

      // Create default views depending on template
      const viewsToCreate: Array<{
        name: string;
        layout: 'table' | 'board' | 'roadmap';
        group_by_field_id: number | null;
        visible_fields: string[];
      }> = [];

      if (template === 'board' || template === 'kanban') {
        viewsToCreate.push(
          { name: 'Board', layout: 'board', group_by_field_id: statusField.id, visible_fields: boardVisibleFields },
          { name: 'Backlog', layout: 'table', group_by_field_id: null, visible_fields: defaultVisibleFields },
          { name: 'Roadmap', layout: 'roadmap', group_by_field_id: null, visible_fields: defaultVisibleFields }
        );
      } else if (template === 'roadmap' || template === 'feature_release') {
        viewsToCreate.push(
          { name: 'Roadmap', layout: 'roadmap', group_by_field_id: null, visible_fields: defaultVisibleFields },
          { name: 'Board', layout: 'board', group_by_field_id: statusField.id, visible_fields: boardVisibleFields },
          { name: 'All items', layout: 'table', group_by_field_id: null, visible_fields: defaultVisibleFields }
        );
      } else if (template === 'team_planning' && iterationField) {
        viewsToCreate.push(
          { name: 'Current sprint', layout: 'board', group_by_field_id: statusField.id, visible_fields: boardVisibleFields },
          { name: 'Backlog', layout: 'table', group_by_field_id: iterationField.id, visible_fields: defaultVisibleFields },
          { name: 'Roadmap', layout: 'roadmap', group_by_field_id: null, visible_fields: defaultVisibleFields }
        );
      } else {
        viewsToCreate.push(
          { name: 'View 1', layout: 'table', group_by_field_id: null, visible_fields: defaultVisibleFields },
          { name: 'Board', layout: 'board', group_by_field_id: statusField.id, visible_fields: boardVisibleFields },
          { name: 'Roadmap', layout: 'roadmap', group_by_field_id: null, visible_fields: defaultVisibleFields }
        );
      }

      const views: PMView[] = [];
      for (let idx = 0; idx < viewsToCreate.length; idx++) {
        const v = viewsToCreate[idx];
        const vRes = await client.query<PMView>(
          `INSERT INTO pm_views (
             project_id, name, layout, filter_query, group_by_field_id,
             visible_fields, roadmap_start_field_id, roadmap_end_field_id, roadmap_zoom, position
           )
           VALUES ($1, $2, $3, '', $4, $5::jsonb, $6, $7, 'month', $8)
           RETURNING *`,
          [
            project.id,
            v.name,
            v.layout,
            v.group_by_field_id,
            JSON.stringify(v.visible_fields),
            startDateField.id,
            targetDateField.id,
            idx,
          ]
        );
        views.push(vRes.rows[0]);
      }

      // Optionally seed starter items only when explicitly requested
      const items: PMItem[] = [];
      if (input.seed_sample_items === true) {
        const firstStatus = statusOptions[0].id;
        const midStatus =
          statusOptions.find((o) => o.id === 'status_in_progress')?.id || statusOptions[0].id;
        const doneStatus =
          statusOptions.find((o) => o.id === 'status_done')?.id || statusOptions[statusOptions.length - 1].id;

        const starterItems = [
          {
            title: 'Define project scope & technical architecture',
            body: '## Overview\nDocument core goals, milestones, and technical requirements.\n\n### Checklist\n- [x] Define requirements\n- [x] Finalize database schema\n- [ ] Review architecture notes',
            item_type: 'issue',
            state: 'closed',
            assignees: ['Admin'],
            labels: [{ name: 'documentation', color: '#0075ca' }],
            field_values: {
              [String(statusField.id)]: doneStatus,
              [String(priorityField.id)]: 'prio_p1',
              [String(sizeField.id)]: 'size_s',
              [String(startDateField.id)]: formatDateOffset(-10),
              [String(targetDateField.id)]: formatDateOffset(-3),
              ...(iterationField ? { [String(iterationField.id)]: 'iter_1' } : {}),
            },
          },
          {
            title: 'Design UI components and responsive layout',
            body: 'Create clean UI mockups and implement reusable components.\n\n- [x] Color tokens & dark mode\n- [ ] Mobile navigation polish\n- [ ] Accessibility audit',
            item_type: 'issue',
            state: 'open',
            assignees: ['Admin'],
            labels: [
              { name: 'enhancement', color: '#a2eeef' },
              { name: 'ui/ux', color: '#7057ff' },
            ],
            field_values: {
              [String(statusField.id)]: midStatus,
              [String(priorityField.id)]: 'prio_p0',
              [String(sizeField.id)]: 'size_m',
              [String(startDateField.id)]: formatDateOffset(-2),
              [String(targetDateField.id)]: formatDateOffset(7),
              ...(iterationField ? { [String(iterationField.id)]: 'iter_1' } : {}),
            },
          },
          {
            title: 'Implement backend API endpoints and validation',
            body: 'Build REST API routes with proper error handling and PostgreSQL persistence.\n\n- [ ] Request schema validation\n- [ ] Integration testing',
            item_type: 'draft',
            state: 'open',
            assignees: ['Admin'],
            labels: [{ name: 'backend', color: '#1d76db' }],
            field_values: {
              [String(statusField.id)]: firstStatus,
              [String(priorityField.id)]: 'prio_p1',
              [String(sizeField.id)]: 'size_l',
              [String(startDateField.id)]: formatDateOffset(5),
              [String(targetDateField.id)]: formatDateOffset(16),
              ...(iterationField ? { [String(iterationField.id)]: 'iter_2' } : {}),
            },
          },
          {
            title: 'Fix edge case on filter query parsing',
            body: 'Ensure quoted filter values like `status:"In Progress"` parse accurately alongside negation tokens.',
            item_type: 'issue',
            state: 'open',
            assignees: [],
            labels: [{ name: 'bug', color: '#d73a4a' }],
            field_values: {
              [String(statusField.id)]: firstStatus,
              [String(priorityField.id)]: 'prio_p2',
              [String(sizeField.id)]: 'size_xs',
              [String(startDateField.id)]: formatDateOffset(12),
              [String(targetDateField.id)]: formatDateOffset(20),
              ...(iterationField ? { [String(iterationField.id)]: 'iter_2' } : {}),
            },
          },
        ];

        for (let i = 0; i < starterItems.length; i++) {
          const item = starterItems[i];
          const itemRes = await client.query<PMItem>(
            `INSERT INTO pm_items (
               project_id, item_number, title, body, item_type, state,
               assignees, labels, field_values, position
             )
             VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8::jsonb, $9::jsonb, $10)
             RETURNING *`,
            [
              project.id,
              i + 1,
              item.title,
              item.body,
              item.item_type,
              item.state,
              JSON.stringify(item.assignees),
              JSON.stringify(item.labels),
              JSON.stringify(item.field_values),
              (i + 1) * 1000,
            ]
          );
          items.push({ ...itemRes.rows[0], comment_count: 0 });
        }
      }

      await client.query('COMMIT');
      return { project, fields, views, items };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  static async update(id: number, input: UpdatePMProjectInput): Promise<PMProject | null> {
    await ensureProjectSchema();

    const updates: string[] = [];
    const values: unknown[] = [];
    let paramCount = 1;

    if (input.title !== undefined) {
      updates.push(`title = $${paramCount++}`);
      values.push(input.title.trim());
    }
    if (input.description !== undefined) {
      updates.push(`description = $${paramCount++}`);
      values.push(input.description);
    }
    if (input.readme !== undefined) {
      updates.push(`readme = $${paramCount++}`);
      values.push(input.readme);
    }
    if (input.status !== undefined) {
      updates.push(`status = $${paramCount++}`);
      values.push(input.status);
    }
    if (input.visibility !== undefined) {
      updates.push(`visibility = $${paramCount++}`);
      values.push(input.visibility);
    }
    if (input.icon !== undefined) {
      updates.push(`icon = $${paramCount++}`);
      values.push(input.icon);
    }

    if (updates.length === 0) {
      throw new AppError('No fields to update', 400);
    }

    updates.push(`updated_at = NOW()`);
    values.push(id);

    const res = await pool.query<PMProject>(
      `UPDATE pm_projects SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING *`,
      values
    );
    return res.rows[0] || null;
  }

  static async delete(id: number): Promise<boolean> {
    await ensureProjectSchema();
    const res = await pool.query('DELETE FROM pm_projects WHERE id = $1 RETURNING id', [id]);
    return (res.rowCount ?? 0) > 0;
  }

  // ============== FIELDS ==============
  static async createField(projectId: number, input: CreatePMFieldInput): Promise<PMField> {
    await ensureProjectSchema();
    if (!input.name?.trim()) {
      throw new AppError('Field name is required', 400);
    }

    const posRes = await pool.query<{ max_pos: number }>(
      'SELECT COALESCE(MAX(position), -1)::int AS max_pos FROM pm_fields WHERE project_id = $1',
      [projectId]
    );
    const nextPos = (posRes.rows[0]?.max_pos ?? -1) + 1;

    let options = input.options || [];
    if (input.field_type === 'single_select' && options.length === 0) {
      options = [
        { id: `opt_${Date.now()}_1`, name: 'Option 1', color: 'BLUE' },
        { id: `opt_${Date.now()}_2`, name: 'Option 2', color: 'GREEN' },
      ];
    } else if (input.field_type === 'iteration' && options.length === 0) {
      options = getDefaultIterations();
    }

    const res = await pool.query<PMField>(
      `INSERT INTO pm_fields (project_id, name, field_type, is_system, options, position)
       VALUES ($1, $2, $3, FALSE, $4::jsonb, $5)
       RETURNING *`,
      [projectId, input.name.trim(), input.field_type, JSON.stringify(options), nextPos]
    );

    await pool.query('UPDATE pm_projects SET updated_at = NOW() WHERE id = $1', [projectId]);
    return res.rows[0];
  }

  static async updateField(
    projectId: number,
    fieldId: number,
    input: UpdatePMFieldInput
  ): Promise<PMField | null> {
    await ensureProjectSchema();

    const updates: string[] = [];
    const values: unknown[] = [];
    let paramCount = 1;

    if (input.name !== undefined) {
      updates.push(`name = $${paramCount++}`);
      values.push(input.name.trim());
    }
    if (input.options !== undefined) {
      updates.push(`options = $${paramCount++}::jsonb`);
      values.push(JSON.stringify(input.options));
    }
    if (input.position !== undefined) {
      updates.push(`position = $${paramCount++}`);
      values.push(input.position);
    }

    if (updates.length === 0) {
      throw new AppError('No fields to update', 400);
    }

    values.push(fieldId, projectId);

    const res = await pool.query<PMField>(
      `UPDATE pm_fields SET ${updates.join(', ')}
       WHERE id = $${paramCount++} AND project_id = $${paramCount}
       RETURNING *`,
      values
    );

    if (res.rows[0]) {
      await pool.query('UPDATE pm_projects SET updated_at = NOW() WHERE id = $1', [projectId]);
    }
    return res.rows[0] || null;
  }

  static async deleteField(projectId: number, fieldId: number): Promise<boolean> {
    await ensureProjectSchema();

    const check = await pool.query<PMField>(
      'SELECT * FROM pm_fields WHERE id = $1 AND project_id = $2',
      [fieldId, projectId]
    );
    if (check.rows.length === 0) return false;
    if (check.rows[0].is_system) {
      throw new AppError('Cannot delete system field', 400);
    }

    const res = await pool.query(
      'DELETE FROM pm_fields WHERE id = $1 AND project_id = $2 RETURNING id',
      [fieldId, projectId]
    );
    return (res.rowCount ?? 0) > 0;
  }

  // ============== VIEWS ==============
  static async createView(projectId: number, input: CreatePMViewInput): Promise<PMView> {
    await ensureProjectSchema();
    if (!input.name?.trim()) {
      throw new AppError('View name is required', 400);
    }

    const posRes = await pool.query<{ max_pos: number }>(
      'SELECT COALESCE(MAX(position), -1)::int AS max_pos FROM pm_views WHERE project_id = $1',
      [projectId]
    );
    const nextPos = (posRes.rows[0]?.max_pos ?? -1) + 1;

    // Fetch fields to determine smart defaults if omitted
    const fieldsRes = await pool.query<PMField>(
      'SELECT * FROM pm_fields WHERE project_id = $1 ORDER BY position ASC',
      [projectId]
    );
    const fields = fieldsRes.rows;
    const statusField = fields.find((f) => f.is_system || f.name.toLowerCase() === 'status');
    const dateFields = fields.filter((f) => f.field_type === 'date');

    const layout = input.layout || 'table';
    const groupBy =
      input.group_by_field_id !== undefined
        ? input.group_by_field_id
        : layout === 'board'
        ? statusField?.id ?? null
        : null;

    const visibleFields =
      input.visible_fields && input.visible_fields.length > 0
        ? input.visible_fields
        : ['assignees', ...fields.slice(0, 4).map((f) => `field:${f.id}`), 'labels'];

    const res = await pool.query<PMView>(
      `INSERT INTO pm_views (
         project_id, name, layout, filter_query, group_by_field_id,
         sort_field, sort_direction, visible_fields,
         roadmap_start_field_id, roadmap_end_field_id, roadmap_zoom, position
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9, $10, $11, $12)
       RETURNING *`,
      [
        projectId,
        input.name.trim(),
        layout,
        input.filter_query || '',
        groupBy,
        input.sort_field || null,
        input.sort_direction || 'asc',
        JSON.stringify(visibleFields),
        input.roadmap_start_field_id !== undefined
          ? input.roadmap_start_field_id
          : dateFields[0]?.id ?? null,
        input.roadmap_end_field_id !== undefined
          ? input.roadmap_end_field_id
          : dateFields[1]?.id ?? dateFields[0]?.id ?? null,
        input.roadmap_zoom || 'month',
        nextPos,
      ]
    );

    return res.rows[0];
  }

  static async updateView(
    projectId: number,
    viewId: number,
    input: UpdatePMViewInput
  ): Promise<PMView | null> {
    await ensureProjectSchema();

    const updates: string[] = [];
    const values: unknown[] = [];
    let paramCount = 1;

    if (input.name !== undefined) {
      updates.push(`name = $${paramCount++}`);
      values.push(input.name.trim());
    }
    if (input.layout !== undefined) {
      updates.push(`layout = $${paramCount++}`);
      values.push(input.layout);
    }
    if (input.filter_query !== undefined) {
      updates.push(`filter_query = $${paramCount++}`);
      values.push(input.filter_query);
    }
    if (input.group_by_field_id !== undefined) {
      updates.push(`group_by_field_id = $${paramCount++}`);
      values.push(input.group_by_field_id);
    }
    if (input.sort_field !== undefined) {
      updates.push(`sort_field = $${paramCount++}`);
      values.push(input.sort_field);
    }
    if (input.sort_direction !== undefined) {
      updates.push(`sort_direction = $${paramCount++}`);
      values.push(input.sort_direction);
    }
    if (input.visible_fields !== undefined) {
      updates.push(`visible_fields = $${paramCount++}::jsonb`);
      values.push(JSON.stringify(input.visible_fields));
    }
    if (input.roadmap_start_field_id !== undefined) {
      updates.push(`roadmap_start_field_id = $${paramCount++}`);
      values.push(input.roadmap_start_field_id);
    }
    if (input.roadmap_end_field_id !== undefined) {
      updates.push(`roadmap_end_field_id = $${paramCount++}`);
      values.push(input.roadmap_end_field_id);
    }
    if (input.roadmap_zoom !== undefined) {
      updates.push(`roadmap_zoom = $${paramCount++}`);
      values.push(input.roadmap_zoom);
    }
    if (input.position !== undefined) {
      updates.push(`position = $${paramCount++}`);
      values.push(input.position);
    }

    if (updates.length === 0) {
      throw new AppError('No view fields to update', 400);
    }

    values.push(viewId, projectId);
    const res = await pool.query<PMView>(
      `UPDATE pm_views SET ${updates.join(', ')}
       WHERE id = $${paramCount++} AND project_id = $${paramCount}
       RETURNING *`,
      values
    );
    return res.rows[0] || null;
  }

  static async deleteView(projectId: number, viewId: number): Promise<boolean> {
    await ensureProjectSchema();

    const countRes = await pool.query<{ cnt: number }>(
      'SELECT COUNT(*)::int AS cnt FROM pm_views WHERE project_id = $1',
      [projectId]
    );
    if ((countRes.rows[0]?.cnt ?? 0) <= 1) {
      throw new AppError('Project must have at least one view', 400);
    }

    const res = await pool.query(
      'DELETE FROM pm_views WHERE id = $1 AND project_id = $2 RETURNING id',
      [viewId, projectId]
    );
    return (res.rowCount ?? 0) > 0;
  }

  // ============== ITEMS ==============
  static async createItem(projectId: number, input: CreatePMItemInput): Promise<PMItem> {
    await ensureProjectSchema();
    if (!input.title?.trim()) {
      throw new AppError('Item title is required', 400);
    }

    const metaRes = await pool.query<{ max_num: number; max_pos: number }>(
      `SELECT
         COALESCE(MAX(item_number), 0)::int AS max_num,
         COALESCE(MAX(position), 0)::float AS max_pos
       FROM pm_items WHERE project_id = $1`,
      [projectId]
    );
    const nextNumber = (metaRes.rows[0]?.max_num ?? 0) + 1;
    const nextPos = input.position ?? (metaRes.rows[0]?.max_pos ?? 0) + 1000;

    const res = await pool.query<PMItem>(
      `INSERT INTO pm_items (
         project_id, item_number, title, body, item_type, state,
         assignees, labels, field_values, position
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8::jsonb, $9::jsonb, $10)
       RETURNING *`,
      [
        projectId,
        nextNumber,
        input.title.trim(),
        input.body || '',
        input.item_type || 'draft',
        input.state || 'open',
        JSON.stringify(input.assignees || []),
        JSON.stringify(input.labels || []),
        JSON.stringify(input.field_values || {}),
        nextPos,
      ]
    );

    await pool.query('UPDATE pm_projects SET updated_at = NOW() WHERE id = $1', [projectId]);
    return { ...res.rows[0], comment_count: 0 };
  }

  static async updateItem(
    projectId: number,
    itemId: number,
    input: UpdatePMItemInput
  ): Promise<PMItem | null> {
    await ensureProjectSchema();

    const updates: string[] = [];
    const values: unknown[] = [];
    let paramCount = 1;

    if (input.title !== undefined) {
      updates.push(`title = $${paramCount++}`);
      values.push(input.title.trim());
    }
    if (input.body !== undefined) {
      updates.push(`body = $${paramCount++}`);
      values.push(input.body);
    }
    if (input.item_type !== undefined) {
      updates.push(`item_type = $${paramCount++}`);
      values.push(input.item_type);
    }
    if (input.state !== undefined) {
      updates.push(`state = $${paramCount++}`);
      values.push(input.state);
    }
    if (input.assignees !== undefined) {
      updates.push(`assignees = $${paramCount++}::jsonb`);
      values.push(JSON.stringify(input.assignees));
    }
    if (input.labels !== undefined) {
      updates.push(`labels = $${paramCount++}::jsonb`);
      values.push(JSON.stringify(input.labels));
    }
    if (input.field_values !== undefined) {
      updates.push(`field_values = $${paramCount++}::jsonb`);
      values.push(JSON.stringify(input.field_values));
    }
    if (input.position !== undefined) {
      updates.push(`position = $${paramCount++}`);
      values.push(input.position);
    }
    if (input.archived !== undefined) {
      updates.push(`archived = $${paramCount++}`);
      values.push(input.archived);
    }

    if (updates.length === 0) {
      throw new AppError('No fields to update', 400);
    }

    updates.push(`updated_at = NOW()`);
    values.push(itemId, projectId);

    const res = await pool.query<PMItem>(
      `UPDATE pm_items SET ${updates.join(', ')}
       WHERE id = $${paramCount++} AND project_id = $${paramCount}
       RETURNING *`,
      values
    );

    if (res.rows[0]) {
      await pool.query('UPDATE pm_projects SET updated_at = NOW() WHERE id = $1', [projectId]);
    }
    return res.rows[0] || null;
  }

  static async deleteItem(projectId: number, itemId: number): Promise<boolean> {
    await ensureProjectSchema();
    const res = await pool.query(
      'DELETE FROM pm_items WHERE id = $1 AND project_id = $2 RETURNING id',
      [itemId, projectId]
    );
    if ((res.rowCount ?? 0) > 0) {
      await pool.query('UPDATE pm_projects SET updated_at = NOW() WHERE id = $1', [projectId]);
      return true;
    }
    return false;
  }

  // ============== COMMENTS ==============
  static async getComments(itemId: number): Promise<PMComment[]> {
    await ensureProjectSchema();
    const res = await pool.query<PMComment>(
      'SELECT * FROM pm_comments WHERE item_id = $1 ORDER BY created_at ASC',
      [itemId]
    );
    return res.rows;
  }

  static async createComment(
    itemId: number,
    body: string,
    author: string = 'Admin'
  ): Promise<PMComment> {
    await ensureProjectSchema();
    if (!body?.trim()) {
      throw new AppError('Comment body is required', 400);
    }
    const res = await pool.query<PMComment>(
      `INSERT INTO pm_comments (item_id, author, body)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [itemId, author, body.trim()]
    );
    return res.rows[0];
  }

  static async updateComment(commentId: number, body: string): Promise<PMComment | null> {
    await ensureProjectSchema();
    if (!body?.trim()) {
      throw new AppError('Comment body is required', 400);
    }
    const res = await pool.query<PMComment>(
      `UPDATE pm_comments SET body = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
      [body.trim(), commentId]
    );
    return res.rows[0] || null;
  }

  static async deleteComment(commentId: number): Promise<boolean> {
    await ensureProjectSchema();
    const res = await pool.query('DELETE FROM pm_comments WHERE id = $1 RETURNING id', [commentId]);
    return (res.rowCount ?? 0) > 0;
  }

  // ============== READ-ONLY DISPLAY / SCREENSAVER FEED ==============
  static async getDisplayFeed(options?: {
    projectIds?: number[];
    includeClosedProjects?: boolean;
    limit?: number;
  }): Promise<PMDisplayFeed> {
    await ensureProjectSchema();

    const whereConditions: string[] = [];
    const params: unknown[] = [];
    let paramIdx = 1;

    if (!options?.includeClosedProjects) {
      whereConditions.push(`status = 'open'`);
    }
    if (options?.projectIds && options.projectIds.length > 0) {
      whereConditions.push(`id = ANY($${paramIdx++}::int[])`);
      params.push(options.projectIds);
    }

    const projectWhere = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';
    const projectsRes = await pool.query<PMProject>(
      `SELECT * FROM pm_projects ${projectWhere} ORDER BY updated_at DESC, id ASC`,
      params
    );
    const projects = projectsRes.rows;

    if (projects.length === 0) {
      return {
        generated_at: new Date().toISOString(),
        summary: {
          total_projects: 0,
          total_tasks: 0,
          todo_count: 0,
          in_progress_count: 0,
          done_count: 0,
          completion_rate: 0,
        },
        tasks: { todo: [], in_progress: [], done: [] },
        projects: [],
      };
    }

    const pIds = projects.map((p) => p.id);
    const fieldsRes = await pool.query<PMField>(
      'SELECT * FROM pm_fields WHERE project_id = ANY($1::int[]) ORDER BY position ASC, id ASC',
      [pIds]
    );
    const itemsRes = await pool.query<PMItem>(
      `SELECT * FROM pm_items
       WHERE project_id = ANY($1::int[]) AND archived = FALSE
       ORDER BY position ASC, updated_at DESC`,
      [pIds]
    );

    const fieldsByProject = new Map<number, PMField[]>();
    for (const f of fieldsRes.rows) {
      const list = fieldsByProject.get(f.project_id) || [];
      list.push(f);
      fieldsByProject.set(f.project_id, list);
    }

    const projectMap = new Map<number, PMProject>(projects.map((p) => [p.id, p]));
    const projectCounts = new Map<number, { total: number; todo: number; in_progress: number; done: number }>();
    for (const p of projects) {
      projectCounts.set(p.id, { total: 0, todo: 0, in_progress: 0, done: 0 });
    }

    const classifyBucket = (
      item: PMItem,
      statusOpt: PMFieldOption | undefined
    ): PMTaskBucket => {
      if (item.state === 'closed') return 'done';
      const raw = `${statusOpt?.id || ''} ${statusOpt?.name || ''}`.toLowerCase();
      if (/\b(done|complete|completed|finished|selesai|shipped|closed|resolved)\b/.test(raw)) {
        return 'done';
      }
      if (/\b(progress|in_progress|doing|working|active|review|in_review|qa|testing|sedang|proses|wip)\b/.test(raw)) {
        return 'in_progress';
      }
      return 'todo';
    };

    const parseChecklist = (body?: string) => {
      if (!body) return { total: 0, checked: 0 };
      const matches = body.match(/^\s*[-*]\s+\[([ xX])\]/gm);
      if (!matches) return { total: 0, checked: 0 };
      const checked = matches.filter((m) => /\[[xX]\]/.test(m)).length;
      return { total: matches.length, checked };
    };

    const todo: PMDisplayTask[] = [];
    const in_progress: PMDisplayTask[] = [];
    const done: PMDisplayTask[] = [];

    for (const item of itemsRes.rows) {
      const proj = projectMap.get(item.project_id);
      if (!proj) continue;

      const pFields = fieldsByProject.get(proj.id) || [];
      const statusField = pFields.find((f) => f.is_system || f.name.toLowerCase() === 'status');
      const priorityField = pFields.find(
        (f) => f.field_type === 'single_select' && f.name.toLowerCase().includes('priority')
      );
      const sizeField = pFields.find(
        (f) => f.field_type === 'single_select' && f.name.toLowerCase().includes('size')
      );
      const dateFields = pFields.filter((f) => f.field_type === 'date');
      const startDateField =
        dateFields.find((f) => f.name.toLowerCase().includes('start')) || dateFields[0];
      const targetDateField =
        dateFields.find((f) => f.id !== startDateField?.id) || dateFields[1] || dateFields[0];
      const iterationField = pFields.find((f) => f.field_type === 'iteration');

      const fv = item.field_values || {};

      const findSelectOpt = (field?: PMField): PMFieldOption | undefined => {
        if (!field) return undefined;
        const val = fv[String(field.id)];
        if (!val) return undefined;
        return (field.options as PMFieldOption[]).find((o) => o.id === String(val));
      };

      const statusOpt = findSelectOpt(statusField);
      const priorityOpt = findSelectOpt(priorityField);
      const sizeOpt = findSelectOpt(sizeField);

      let iterOpt: PMIterationOption | null = null;
      if (iterationField && fv[String(iterationField.id)]) {
        const found = (iterationField.options as PMIterationOption[]).find(
          (o) => o.id === String(fv[String(iterationField.id)])
        );
        if (found) iterOpt = found;
      }

      const bucket = classifyBucket(item, statusOpt);

      const counts = projectCounts.get(proj.id)!;
      counts.total++;
      counts[bucket]++;

      const displayTask: PMDisplayTask = {
        id: item.id,
        item_number: item.item_number,
        title: item.title,
        item_type: item.item_type,
        state: item.state,
        bucket,
        status: statusOpt ? { name: statusOpt.name, color: statusOpt.color } : null,
        priority: priorityOpt ? { name: priorityOpt.name, color: priorityOpt.color } : null,
        size: sizeOpt ? { name: sizeOpt.name, color: sizeOpt.color } : null,
        start_date: startDateField && fv[String(startDateField.id)] ? String(fv[String(startDateField.id)]) : null,
        target_date: targetDateField && fv[String(targetDateField.id)] ? String(fv[String(targetDateField.id)]) : null,
        iteration: iterOpt,
        assignees: item.assignees || [],
        labels: item.labels || [],
        checklist: parseChecklist(item.body),
        project: {
          id: proj.id,
          title: proj.title,
          description: proj.description || '',
          status: proj.status,
          icon: proj.icon,
        },
        created_at: item.created_at,
        updated_at: item.updated_at,
      };

      if (bucket === 'done') done.push(displayTask);
      else if (bucket === 'in_progress') in_progress.push(displayTask);
      else todo.push(displayTask);
    }

    const totalTasks = todo.length + in_progress.length + done.length;
    const completionRate = totalTasks > 0 ? Math.round((done.length / totalTasks) * 100) : 0;

    const limit = options?.limit && options.limit > 0 ? options.limit : undefined;

    const projectSummaries: PMDisplayProjectSummary[] = projects.map((p) => {
      const c = projectCounts.get(p.id)!;
      return {
        id: p.id,
        title: p.title,
        description: p.description || '',
        status: p.status,
        icon: p.icon,
        counts: {
          ...c,
          completion_rate: c.total > 0 ? Math.round((c.done / c.total) * 100) : 0,
        },
        updated_at: p.updated_at,
      };
    });

    return {
      generated_at: new Date().toISOString(),
      summary: {
        total_projects: projects.length,
        total_tasks: totalTasks,
        todo_count: todo.length,
        in_progress_count: in_progress.length,
        done_count: done.length,
        completion_rate: completionRate,
      },
      tasks: {
        todo: limit ? todo.slice(0, limit) : todo,
        in_progress: limit ? in_progress.slice(0, limit) : in_progress,
        done: limit ? done.slice(0, limit) : done,
      },
      projects: projectSummaries,
    };
  }
}
