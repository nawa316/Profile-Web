// Type definitions for API responses

export interface Blog {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  image: string;
  author: string;
  category: string;
  tags: string[];
  status: 'draft' | 'published';
  published_at: string;
  read_time: number;
  created_at: string;
  updated_at: string;
}

export interface Portfolio {
  id: number;
  title: string;
  description: string;
  image: string;
  technologies: string[];
  category: string;
  link: string;
  github: string;
  created_at: string;
  updated_at: string;
}

export interface Experience {
  id: number;
  organization: string;
  role: string;
  description: string;
  image: string;
  start_date: string;
  end_date: string | null;
  type: 'organization' | 'work' | 'volunteer';
  skills: string[];
  location: string;
  photos?: string[];
  created_at: string;
  updated_at: string;
}

export interface CreateBlogInput {
  title: string;
  slug: string;
  excerpt?: string;
  content: string;
  image?: string;
  author: string;
  category: string;
  tags?: string[];
  status?: 'draft' | 'published';
  published_at: string;
  read_time: number;
}

export interface UpdateBlogInput {
  title?: string;
  slug?: string;
  excerpt?: string;
  content?: string;
  image?: string;
  author?: string;
  category?: string;
  tags?: string[];
  status?: 'draft' | 'published';
  published_at?: string;
  read_time?: number;
}

export interface CreatePortfolioInput {
  title: string;
  description: string;
  image?: string;
  technologies?: string[];
  category: string;
  link?: string;
  github?: string;
}

export interface UpdatePortfolioInput {
  title?: string;
  description?: string;
  image?: string;
  technologies?: string[];
  category?: string;
  link?: string;
  github?: string;
}

export interface CreateExperienceInput {
  organization: string;
  role: string;
  description: string;
  image?: string;
  start_date: string;
  end_date?: string | null;
  type: 'organization' | 'work' | 'volunteer';
  skills?: string[];
  location?: string;
  photos?: string[];
}

export interface UpdateExperienceInput {
  organization?: string;
  role?: string;
  description?: string;
  image?: string;
  start_date?: string;
  end_date?: string | null;
  type?: 'organization' | 'work' | 'volunteer';
  skills?: string[];
  location?: string;
  photos?: string[];
}

export interface Profile {
  id: number;
  name: string;
  tagline: string;
  about_text: string;
  email: string;
  phone: string;
  location: string;
  github: string;
  linkedin: string;
  cv_url: string;
  photo_url: string;
  created_at: string;
  updated_at: string;
}

export interface UpdateProfileInput {
  name?: string;
  tagline?: string;
  about_text?: string;
  email?: string;
  phone?: string;
  location?: string;
  github?: string;
  linkedin?: string;
  cv_url?: string;
  photo_url?: string;
}

export interface Education {
  id: number;
  institution: string;
  degree: string;
  major: string;
  start_date: string;
  end_date: string | null;
  gpa: string;
  description: string;
  created_at: string;
  updated_at: string;
}

export interface CreateEducationInput {
  institution: string;
  degree: string;
  major?: string;
  start_date: string;
  end_date?: string | null;
  gpa?: string;
  description?: string;
}

export interface UpdateEducationInput {
  institution?: string;
  degree?: string;
  major?: string;
  start_date?: string;
  end_date?: string | null;
  gpa?: string;
  description?: string;
}

export interface Certification {
  id: number;
  name: string;
  issuer: string;
  date: string;
  expiry_date: string | null;
  description: string;
  credential_url: string;
  file_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateCertificationInput {
  name: string;
  issuer: string;
  date: string;
  expiry_date?: string | null;
  description?: string | null;
  credential_url?: string | null;
  file_url?: string | null;
}

export interface UpdateCertificationInput {
  name?: string;
  issuer?: string;
  date?: string;
  expiry_date?: string | null;
  description?: string | null;
  credential_url?: string | null;
  file_url?: string | null;
}

export interface Achievement {
  id: number;
  title: string;
  description: string;
  year: number;
  created_at: string;
  updated_at: string;
}

export interface CreateAchievementInput {
  title: string;
  description?: string;
  year: number;
}

export interface UpdateAchievementInput {
  title?: string;
  description?: string;
  year?: number;
}

export interface Skill {
  id: number;
  name: string;
  image: string | null;
  category: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateSkillInput {
  name: string;
  image?: string | null;
  category?: string | null;
}

export interface UpdateSkillInput {
  name?: string;
  image?: string | null;
  category?: string | null;
}

// ==========================================
// Project Management (GitHub Projects Clone)
// ==========================================

export type PMColor =
  | 'GRAY'
  | 'BLUE'
  | 'GREEN'
  | 'YELLOW'
  | 'ORANGE'
  | 'RED'
  | 'PINK'
  | 'PURPLE';

export type PMFieldType = 'single_select' | 'text' | 'number' | 'date' | 'iteration';
export type PMViewLayout = 'table' | 'board' | 'roadmap';
export type PMRoadmapZoom = 'month' | 'quarter' | 'year';
export type PMItemType = 'draft' | 'issue' | 'pr';
export type PMItemState = 'open' | 'closed';
export type PMProjectTemplate =
  | 'table'
  | 'board'
  | 'roadmap'
  | 'kanban'
  | 'team_planning'
  | 'feature_release'
  | 'bug_tracker';

export interface PMFieldOption {
  id: string;
  name: string;
  color: PMColor;
  description?: string;
}

export interface PMIterationOption {
  id: string;
  title: string;
  start_date: string; // YYYY-MM-DD
  duration: number; // days
}

export interface PMLabel {
  name: string;
  color: string; // hex e.g. '#0969da'
}

export interface PMProject {
  id: number;
  title: string;
  description: string;
  readme: string;
  status: 'open' | 'closed';
  visibility: 'private' | 'public';
  icon: string;
  item_count?: number;
  open_item_count?: number;
  done_item_count?: number;
  created_at: string;
  updated_at: string;
}

export interface PMField {
  id: number;
  project_id: number;
  name: string;
  field_type: PMFieldType;
  is_system: boolean;
  options: (PMFieldOption | PMIterationOption)[];
  position: number;
  created_at: string;
}

export interface PMView {
  id: number;
  project_id: number;
  name: string;
  layout: PMViewLayout;
  filter_query: string;
  group_by_field_id: number | null;
  sort_field: string | null;
  sort_direction: 'asc' | 'desc';
  visible_fields: string[]; // 'assignees' | 'labels' | `field:${id}`
  roadmap_start_field_id: number | null;
  roadmap_end_field_id: number | null;
  roadmap_zoom: PMRoadmapZoom;
  position: number;
  created_at: string;
}

export interface PMItem {
  id: number;
  project_id: number;
  item_number: number;
  title: string;
  body: string;
  item_type: PMItemType;
  state: PMItemState;
  assignees: string[];
  labels: PMLabel[];
  field_values: Record<string, string | number | null>;
  position: number;
  archived: boolean;
  comment_count?: number;
  created_at: string;
  updated_at: string;
}

export interface PMComment {
  id: number;
  item_id: number;
  author: string;
  body: string;
  created_at: string;
  updated_at: string;
}

export interface PMProjectDetail {
  project: PMProject;
  fields: PMField[];
  views: PMView[];
  items: PMItem[];
}

export interface CreatePMProjectInput {
  title: string;
  description?: string;
  readme?: string;
  template?: PMProjectTemplate;
  seed_sample_items?: boolean;
}

export interface UpdatePMProjectInput {
  title?: string;
  description?: string;
  readme?: string;
  status?: 'open' | 'closed';
  visibility?: 'private' | 'public';
  icon?: string;
}

export interface CreatePMFieldInput {
  name: string;
  field_type: PMFieldType;
  options?: (PMFieldOption | PMIterationOption)[];
}

export interface UpdatePMFieldInput {
  name?: string;
  options?: (PMFieldOption | PMIterationOption)[];
  position?: number;
}

export interface CreatePMViewInput {
  name: string;
  layout?: PMViewLayout;
  filter_query?: string;
  group_by_field_id?: number | null;
  sort_field?: string | null;
  sort_direction?: 'asc' | 'desc';
  visible_fields?: string[];
  roadmap_start_field_id?: number | null;
  roadmap_end_field_id?: number | null;
  roadmap_zoom?: PMRoadmapZoom;
}

export interface UpdatePMViewInput {
  name?: string;
  layout?: PMViewLayout;
  filter_query?: string;
  group_by_field_id?: number | null;
  sort_field?: string | null;
  sort_direction?: 'asc' | 'desc';
  visible_fields?: string[];
  roadmap_start_field_id?: number | null;
  roadmap_end_field_id?: number | null;
  roadmap_zoom?: PMRoadmapZoom;
  position?: number;
}

export interface CreatePMItemInput {
  title: string;
  body?: string;
  item_type?: PMItemType;
  state?: PMItemState;
  assignees?: string[];
  labels?: PMLabel[];
  field_values?: Record<string, string | number | null>;
  position?: number;
}

export interface UpdatePMItemInput {
  title?: string;
  body?: string;
  item_type?: PMItemType;
  state?: PMItemState;
  assignees?: string[];
  labels?: PMLabel[];
  field_values?: Record<string, string | number | null>;
  position?: number;
  archived?: boolean;
}

// Read-only Display / Screensaver Feed Types
export type PMTaskBucket = 'todo' | 'in_progress' | 'done';

export interface PMDisplayBadge {
  name: string;
  color: PMColor;
}

export interface PMDisplayTask {
  id: number;
  item_number: number;
  title: string;
  item_type: PMItemType;
  state: PMItemState;
  bucket: PMTaskBucket;
  status: PMDisplayBadge | null;
  priority: PMDisplayBadge | null;
  size: PMDisplayBadge | null;
  start_date: string | null;
  target_date: string | null;
  iteration: PMIterationOption | null;
  assignees: string[];
  labels: PMLabel[];
  checklist: { total: number; checked: number };
  project: {
    id: number;
    title: string;
    description: string;
    status: 'open' | 'closed';
    icon: string;
  };
  created_at: string;
  updated_at: string;
}

export interface PMDisplayProjectSummary {
  id: number;
  title: string;
  description: string;
  status: 'open' | 'closed';
  icon: string;
  counts: {
    total: number;
    todo: number;
    in_progress: number;
    done: number;
    completion_rate: number;
  };
  updated_at: string;
}

export interface PMDisplayFeed {
  generated_at: string;
  summary: {
    total_projects: number;
    total_tasks: number;
    todo_count: number;
    in_progress_count: number;
    done_count: number;
    completion_rate: number;
  };
  tasks: {
    todo: PMDisplayTask[];
    in_progress: PMDisplayTask[];
    done: PMDisplayTask[];
  };
  projects: PMDisplayProjectSummary[];
}
