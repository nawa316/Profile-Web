// API Helper Library for Admin Dashboard
import type { 
  Blog, 
  Portfolio, 
  Experience,
  CreateBlogInput,
  UpdateBlogInput,
  CreatePortfolioInput,
  UpdatePortfolioInput,
  CreateExperienceInput,
  UpdateExperienceInput,
  Profile,
  UpdateProfileInput,
  Education,
  CreateEducationInput,
  UpdateEducationInput,
  Certification,
  CreateCertificationInput,
  UpdateCertificationInput,
  Achievement,
  CreateAchievementInput,
  UpdateAchievementInput,
  Skill,
  CreateSkillInput,
  UpdateSkillInput,
  PMProject,
  PMProjectDetail,
  PMField,
  PMView,
  PMItem,
  PMComment,
  CreatePMProjectInput,
  UpdatePMProjectInput,
  CreatePMFieldInput,
  UpdatePMFieldInput,
  CreatePMViewInput,
  UpdatePMViewInput,
  CreatePMItemInput,
  UpdatePMItemInput
} from './types';

const API_BASE_URL = '/api';

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

class ApiError extends Error {
  constructor(public statusCode: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

async function fetcher<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    const data: ApiResponse<T> = await response.json();

    if (!response.ok) {
      throw new ApiError(
        response.status,
        data.error || `HTTP error! status: ${response.status}`
      );
    }

    if (!data.success) {
      throw new ApiError(response.status, data.error || 'API request failed');
    }

    return data.data as T;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(500, 'Network error or server is down');
  }
}

// Blog API
export const blogApi = {
  getAll: (status?: string) => fetcher<Blog[]>(status ? `/blogs?status=${status}` : '/blogs'),
  getById: (id: number) => fetcher<Blog>(`/blogs/${id}`),
  getBySlug: (slug: string) => fetcher<Blog>(`/blogs/slug/${slug}`),
  getByCategory: (category: string, status?: string) => fetcher<Blog[]>(status ? `/blogs/category/${category}?status=${status}` : `/blogs/category/${category}`),
  getByTag: (tag: string, status?: string) => fetcher<Blog[]>(status ? `/blogs/tag/${tag}?status=${status}` : `/blogs/tag/${tag}`),
  getCategories: (status?: string) => fetcher<string[]>(status ? `/blogs/categories?status=${status}` : '/blogs/categories'),
  getTags: (status?: string) => fetcher<string[]>(status ? `/blogs/tags?status=${status}` : '/blogs/tags'),
  search: (query: string, status?: string) => fetcher<Blog[]>(status ? `/blogs/search?q=${encodeURIComponent(query)}&status=${status}` : `/blogs/search?q=${encodeURIComponent(query)}`),
  create:  (data: CreateBlogInput) => fetcher<Blog>('/blogs', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id: number, data: UpdateBlogInput) => fetcher<Blog>(`/blogs/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id: number) => fetcher<void>(`/blogs/${id}`, {
    method: 'DELETE',
  }),
};

// Portfolio API
export const portfolioApi = {
  getAll: () => fetcher<Portfolio[]>('/portfolios'),
  getById: (id: number) => fetcher<Portfolio>(`/portfolios/${id}`),
  getByCategory: (category: string) => fetcher<Portfolio[]>(`/portfolios/category/${category}`),
  getCategories: () => fetcher<string[]>('/portfolios/categories'),
  search: (query: string) => fetcher<Portfolio[]>(`/portfolios/search?q=${encodeURIComponent(query)}`),
  create: (data: CreatePortfolioInput) => fetcher<Portfolio>('/portfolios', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id: number, data: UpdatePortfolioInput) => fetcher<Portfolio>(`/portfolios/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id: number) => fetcher<void>(`/portfolios/${id}`, {
    method: 'DELETE',
  }),
};

// Experience API
export const experienceApi = {
  getAll: () => fetcher<Experience[]>('/experiences'),
  getById: (id: number) => fetcher<Experience>(`/experiences/${id}`),
  getByType: (type: string) => fetcher<Experience[]>(`/experiences/type/${type}`),
  getCurrent: () => fetcher<Experience[]>('/experiences/current'),
  search: (query: string) => fetcher<Experience[]>(`/experiences/search?q=${encodeURIComponent(query)}`),
  create: (data: CreateExperienceInput) => fetcher<Experience>('/experiences', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id: number, data: UpdateExperienceInput) => fetcher<Experience>(`/experiences/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id: number) => fetcher<void>(`/experiences/${id}`, {
    method: 'DELETE',
  }),
};

// Profile API
export const profileApi = {
  get: () => fetcher<Profile>('/profile'),
  update: (data: UpdateProfileInput) => fetcher<Profile>('/profile', {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
};

// Education API
export const educationApi = {
  getAll: () => fetcher<Education[]>('/educations'),
  getById: (id: number) => fetcher<Education>(`/educations/${id}`),
  create: (data: CreateEducationInput) => fetcher<Education>('/educations', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id: number, data: UpdateEducationInput) => fetcher<Education>(`/educations/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id: number) => fetcher<void>(`/educations/${id}`, {
    method: 'DELETE',
  }),
};

// Certification API
export const certificationApi = {
  getAll: () => fetcher<Certification[]>('/certifications'),
  getById: (id: number) => fetcher<Certification>(`/certifications/${id}`),
  create: (data: CreateCertificationInput) => fetcher<Certification>('/certifications', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id: number, data: UpdateCertificationInput) => fetcher<Certification>(`/certifications/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id: number) => fetcher<void>(`/certifications/${id}`, {
    method: 'DELETE',
  }),
};

// Achievement API
export const achievementApi = {
  getAll: () => fetcher<Achievement[]>('/achievements'),
  getById: (id: number) => fetcher<Achievement>(`/achievements/${id}`),
  create: (data: CreateAchievementInput) => fetcher<Achievement>('/achievements', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id: number, data: UpdateAchievementInput) => fetcher<Achievement>(`/achievements/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id: number) => fetcher<void>(`/achievements/${id}`, {
    method: 'DELETE',
  }),
};

// Skill API
export const skillApi = {
  getAll: () => fetcher<Skill[]>('/skills'),
  getById: (id: number) => fetcher<Skill>(`/skills/${id}`),
  create: (data: CreateSkillInput) => fetcher<Skill>('/skills', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id: number, data: UpdateSkillInput) => fetcher<Skill>(`/skills/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id: number) => fetcher<void>(`/skills/${id}`, {
    method: 'DELETE',
  }),
};

// Project Management (GitHub Projects) API
export const projectApi = {
  getAll: (status?: 'open' | 'closed') =>
    fetcher<PMProject[]>(status ? `/projects?status=${status}` : '/projects'),
  getById: (id: number) => fetcher<PMProjectDetail>(`/projects/${id}`),
  create: (data: CreatePMProjectInput) =>
    fetcher<PMProjectDetail>('/projects', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  update: (id: number, data: UpdatePMProjectInput) =>
    fetcher<PMProject>(`/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  delete: (id: number) =>
    fetcher<void>(`/projects/${id}`, {
      method: 'DELETE',
    }),

  // Fields
  createField: (projectId: number, data: CreatePMFieldInput) =>
    fetcher<PMField>(`/projects/${projectId}/fields`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateField: (projectId: number, fieldId: number, data: UpdatePMFieldInput) =>
    fetcher<PMField>(`/projects/${projectId}/fields/${fieldId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  deleteField: (projectId: number, fieldId: number) =>
    fetcher<void>(`/projects/${projectId}/fields/${fieldId}`, {
      method: 'DELETE',
    }),

  // Views
  createView: (projectId: number, data: CreatePMViewInput) =>
    fetcher<PMView>(`/projects/${projectId}/views`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateView: (projectId: number, viewId: number, data: UpdatePMViewInput) =>
    fetcher<PMView>(`/projects/${projectId}/views/${viewId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  deleteView: (projectId: number, viewId: number) =>
    fetcher<void>(`/projects/${projectId}/views/${viewId}`, {
      method: 'DELETE',
    }),

  // Items
  createItem: (projectId: number, data: CreatePMItemInput) =>
    fetcher<PMItem>(`/projects/${projectId}/items`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateItem: (projectId: number, itemId: number, data: UpdatePMItemInput) =>
    fetcher<PMItem>(`/projects/${projectId}/items/${itemId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  deleteItem: (projectId: number, itemId: number) =>
    fetcher<void>(`/projects/${projectId}/items/${itemId}`, {
      method: 'DELETE',
    }),

  // Comments
  getComments: (projectId: number, itemId: number) =>
    fetcher<PMComment[]>(`/projects/${projectId}/items/${itemId}/comments`),
  createComment: (projectId: number, itemId: number, body: string, author?: string) =>
    fetcher<PMComment>(`/projects/${projectId}/items/${itemId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ body, author }),
    }),
  updateComment: (projectId: number, itemId: number, commentId: number, body: string) =>
    fetcher<PMComment>(`/projects/${projectId}/items/${itemId}/comments/${commentId}`, {
      method: 'PUT',
      body: JSON.stringify({ body }),
    }),
  deleteComment: (projectId: number, itemId: number, commentId: number) =>
    fetcher<void>(`/projects/${projectId}/items/${itemId}/comments/${commentId}`, {
      method: 'DELETE',
    }),
};

export { ApiError };
export type { Blog, Portfolio, Experience, Profile, Education, Certification, Achievement, Skill, PMProject, PMProjectDetail, PMField, PMView, PMItem, PMComment };
