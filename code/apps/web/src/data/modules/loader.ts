import type { CourseDetailData } from '../../types';

const LOADERS: Record<string, () => Promise<{ default: CourseDetailData }>> = {
  alstrudat: () => import('./alstrudat'),
  certan: () => import('./certan'),
  'ing-ii': () => import('./ing-ii'),
  jarkom: () => import('./jarkom'),
  login: () => import('./login'),
  pap: () => import('./pap'),
  pbo: () => import('./pbo'),
  sbd: () => import('./sbd'),
};

export async function loadCourseDetail(slug: string): Promise<CourseDetailData | null> {
  const loader = LOADERS[slug];
  if (!loader) return null;
  const mod = await loader();
  return mod.default;
}
