'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import api from '@/lib/api';
import { Button } from '@/components/ui/Button';

interface Lesson {
  id: string;
  title: string;
  content: string;
  videoUrl?: string;
  nextLessonId?: string;
  prevLessonId?: string;
  completed: boolean;
}

export default function LessonPage() {
  const { id: courseId, lessonId } = useParams<{ id: string; lessonId: string }>();
  const router = useRouter();
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [progress, setProgress] = useState<number>(0);
  const [marking, setMarking] = useState(false);

  useEffect(() => {
    api.get(`/courses/${courseId}/lessons/${lessonId}`).then((r) => setLesson(r.data));
    api.get(`/courses/${courseId}`).then((r) => setProgress(r.data.progress ?? 0));
  }, [courseId, lessonId]);

  if (!lesson) return <main className="max-w-3xl mx-auto p-8">Loading…</main>;

  const markComplete = async () => {
    setMarking(true);
    const { data } = await api.post('/progress', { courseId, lessonId });
    setProgress(data.progress ?? progress);
    setLesson({ ...lesson, completed: true });
    setMarking(false);
  };

  return (
    <main className="max-w-3xl mx-auto p-8">
      <h1 className="text-2xl font-bold mb-4">{lesson.title}</h1>

      {lesson.videoUrl && (
        <div className="mb-6 aspect-video">
          <iframe src={lesson.videoUrl} className="w-full h-full rounded-lg" allowFullScreen />
        </div>
      )}

      <div className="prose max-w-none mb-6">
        <ReactMarkdown>{lesson.content}</ReactMarkdown>
      </div>

      <div className="flex items-center gap-3 mb-6">
        <div className="flex-1 bg-gray-200 rounded-full h-2">
          <div className="bg-blue-600 h-2 rounded-full transition-all" style={{ width: `${progress}%` }} />
        </div>
        <span className="text-sm text-gray-600">{progress}%</span>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          {lesson.prevLessonId && (
            <Button variant="outline" onClick={() => router.push(`/courses/${courseId}/lessons/${lesson.prevLessonId}`)}>
              ← Previous
            </Button>
          )}
          {lesson.nextLessonId && (
            <Button variant="outline" onClick={() => router.push(`/courses/${courseId}/lessons/${lesson.nextLessonId}`)}>
              Next →
            </Button>
          )}
        </div>
        {!lesson.completed && (
          <Button onClick={markComplete} disabled={marking}>
            {marking ? 'Saving…' : 'Mark as Complete'}
          </Button>
        )}
        {lesson.completed && <span className="text-green-600 font-medium">✓ Completed</span>}
      </div>
    </main>
  );
}
