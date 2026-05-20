import type { Task } from './types'

export const initialTasks: Task[] = [
  {
    id: 'task-1',
    title: 'Fix authentication bug',
    description: 'Users are occasionally logged out after refresh in Safari.',
    status: 'todo',
    priority: 'high',
    tags: ['bug', 'auth'],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'task-2',
    title: 'Create dashboard charts',
    description: 'Add weekly activity chart and conversion trend widgets.',
    status: 'in-progress',
    priority: 'medium',
    tags: ['analytics', 'ui'],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'task-3',
    title: 'Improve onboarding flow',
    description: 'Simplify first-run setup and empty state copy.',
    status: 'done',
    priority: 'low',
    tags: ['ux'],
    createdAt: new Date().toISOString(),
  },
]
