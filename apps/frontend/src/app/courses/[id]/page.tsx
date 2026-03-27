'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';
import { Button } from '@/components/ui/Button';

interface Lesson {
  id: string;
  title: string;
}

interface Module {
  id: string;
  title: string;
  lessons: Lesson[];
}

interface Course {
  id: string;
  title: string;
  description: string;
  level: string;
  duration: string;
  instructor: { name: string };
  modules: Module[];
  enrolled: boolean;
  progress: number;
}

export default function CourseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [course, setCourse] = useState<Course | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [openModules, setOpenModules] = useState<Set<string>>(new Set());

  useEffect(() => {
    api.get(`/courses/${id}`)
      .then((r) => setCourse(r.data))
      .catch((e) => { if (e.response?.status === 404) setNotFound(true); });
  }, [id]);

  if (notFound) return (
    <main className="max-w-3xl mx-auto p-8 text-center">
      <h1 className="text-2xl font-bold mb-2">Course not found</h1>
      <Link href="/courses" className="text-blue-600 hover:underline">← Back to courses</Link>
    </main>
  );

  if (!course) return <main className="max-w-3xl mx-auto p-8">Loading…</main>;

  const toggleModule = (mid: string) =>
    setOpenModules((prev) => { const s = new Set(prev); s.has(mid) ? s.delete(mid) : s.add(mid); return s; });

  const handleEnroll = async () => {
    await api.post(`/courses/${id}/enroll`);
    setCourse({ ...course, enrolled: true, progress: 0 });
  };

  return (
    <main className="max-w-3xl mx-auto p-8">
      <Link href="/courses" className="text-blue-600 hover:underline text-sm">← Back to courses</Link>
      <h1 className="text-3xl font-bold mt-4 mb-1">{course.title}</h1>
      <p className="text-gray-500 mb-2">{course.level} · {course.duration} · {course.instructor.name}</p>
      <p className="mb-6">{course.description}</p>

      {course.enrolled ? (
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex-1 bg-gray-200 rounded-full h-2">
              <div className="bg-blue-600 h-2 rounded-full" style={{ width: `${course.progress}%` }} />
            </div>
            <span className="text-sm text-gray-600">{course.progress}%</span>
          </div>
          <Button onClick={() => router.push(`/courses/${id}/lessons/${course.modules[0]?.lessons[0]?.id}`)}>
            Continue
          </Button>
        </div>
      ) : (
        <Button className="mb-6" onClick={handleEnroll}>Enroll</Button>
      )}

      <h2 className="text-xl font-semibold mb-3">Modules</h2>
      <div className="space-y-2">
        {course.modules.map((mod) => (
          <div key={mod.id} className="border rounded-lg">
            <button
              className="w-full text-left px-4 py-3 font-medium flex justify-between"
              onClick={() => toggleModule(mod.id)}
            >
              {mod.title}
              <span>{openModules.has(mod.id) ? '▲' : '▼'}</span>
            </button>
            {openModules.has(mod.id) && (
              <ul className="border-t divide-y">
                {mod.lessons.map((lesson) => (
                  <li key={lesson.id}>
                    <Link
                      href={`/courses/${id}/lessons/${lesson.id}`}
                      className="block px-6 py-2 text-sm hover:bg-gray-50"
                    >
                      {lesson.title}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </main>
  );
}
