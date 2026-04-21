import { useState, useEffect } from 'react';
import { useAuthStore } from '../../store/authStore';
import { supabase } from '../../lib/supabase';
import { useNavigate } from 'react-router-dom';
import {
  School,
  BookOpen,
  Play,
  CheckCircle2,
  Loader2,
  ArrowRight,
  GraduationCap,
  AlertCircle,
  Lock,
} from 'lucide-react';

type Course = {
  id: string;
  title: string;
  description: string | null;
  thumbnail_url: string | null;
  lessonsCount: number;
  progress: number;
};

type Classroom = {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
  courses: Course[];
};

export default function StudentClassrooms() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadClassrooms = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    console.log('🔄 [STUDENT] Loading private classrooms for:', user.id);
    setLoading(true);
    setErrorMsg(null);

    try {
      // 1. جلب معرفات الفصول المشترك فيها الطالب فقط
      const { enrolledIds, error: idsErr } = await supabase
        .from('classroom_students')
        .select('classroom_id')
        .eq('student_id', user.id);

      if (idsErr) throw idsErr;
      if (!enrolledIds?.length) {
        setClassrooms([]);
        setLoading(false);
        return;
      }

      const ids = enrolledIds.map((r) => r.classroom_id);

      // 2. جلب تفاصيل الفصول + الدورات المرتبطة بها فقط
      const { rooms, error: roomsErr } = await supabase
        .from('classrooms')
        .select(
          `
          id, name, description, created_at,
          courses (
            id, title, description, thumbnail_url,
            lessons (id),
            user_progress!left (completed)
          )
        `
        )
        .in('id', ids)
        .order('created_at', { ascending: false });

      if (roomsErr) throw roomsErr;

      // 3. تنسيق البيانات وحساب التقدم
      const formatted: Classroom[] = (rooms || []).map((room) => {
        const courses: Course[] = (room.courses || []).map((c) => {
          const completedCount =
            c.user_progress?.filter((p: any) => p.completed)?.length || 0;
          const totalLessons = c.lessons?.length || 0;
          const progress =
            totalLessons > 0
              ? Math.round((completedCount / totalLessons) * 100)
              : 0;

          return {
            id: c.id,
            title: c.title,
            description: c.description,
            thumbnail_url: c.thumbnail_url,
            lessonsCount: totalLessons,
            progress,
          };
        });

        return {
          id: room.id,
          name: room.name,
          description: room.description,
          created_at: room.created_at,
          courses,
        };
      });

      console.log(`✅ [STUDENT] Loaded ${formatted.length} private classrooms`);
      setClassrooms(formatted);
    } catch (err: any) {
      console.error('❌ [STUDENT] Error:', err);
      setErrorMsg('فشل تحميل الفصول: ' + (err.message || 'خطأ غير معروف'));
    }
    setLoading(false);
  };

  useEffect(() => {
    loadClassrooms();
  }, []);

  return (
    <div
      className="min-h-screen page-enter"
      style={{ background: 'var(--bg-app)' }}
      dir="rtl"
    >
      <div className="max-w-5xl mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/dashboard')}
              className="p-2 rounded-xl transition-colors"
              style={{ color: 'var(--text-secondary)' }}
            >
              <ArrowRight className="w-5 h-5" />
            </button>
            <div className="p-3 bg-blue-100 text-blue-600 rounded-2xl">
              <School className="w-7 h-7" />
            </div>
            <div>
              <h1
                className="text-2xl font-black"
                style={{ color: 'var(--text-primary)' }}
              >
                فصولي الدراسية
              </h1>
              <p
                className="text-sm font-bold"
                style={{ color: 'var(--text-secondary)' }}
              >
                المحتوى الخاص بفصولك (غير متاح لغير المشتركين)
              </p>
            </div>
          </div>
          <button
            onClick={() => navigate('/student/my-courses')}
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-all"
          >
            <BookOpen className="w-4 h-4" /> دوراتي الشخصية
          </button>
        </div>

        {/* Error */}
        {errorMsg && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">حدث خطأ:</p>
              <p className="text-sm">{errorMsg}</p>
              <button
                onClick={loadClassrooms}
                className="mt-2 text-xs font-bold underline hover:text-red-800"
              >
                حاول مرة أخرى
              </button>
            </div>
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
          </div>
        ) : classrooms.length === 0 ? (
          <div
            className="text-center py-16 rounded-3xl border-2 border-dashed"
            style={{ borderColor: 'var(--border-color)' }}
          >
            <Lock
              className="w-14 h-14 mx-auto mb-4"
              style={{ color: 'var(--border-color)' }}
            />
            <p className="font-bold" style={{ color: 'var(--text-secondary)' }}>
              {errorMsg ? 'تحقق من الأخطاء' : 'أنت غير مشترك في أي فصل خاص'}
            </p>
            <p className="text-sm mt-2" style={{ color: 'var(--text-muted)' }}>
              {errorMsg
                ? 'أو تأكد من إعدادات الصلاحيات'
                : 'اطلب من المشرف إضافتك لفصل لعرض محتواه هنا'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {classrooms.map((room) => {
              const isExp = expandedId === room.id;
              const totalLessons = room.courses.reduce(
                (sum, c) => sum + c.lessonsCount,
                0
              );
              const completedLessons = room.courses.reduce(
                (sum, c) =>
                  sum + Math.round((c.progress / 100) * c.lessonsCount),
                0
              );
              const overallProgress =
                totalLessons > 0
                  ? Math.round((completedLessons / totalLessons) * 100)
                  : 0;

              return (
                <div
                  key={room.id}
                  className="rounded-2xl border overflow-hidden"
                  style={{
                    background: 'var(--bg-card)',
                    borderColor: 'var(--border-color)',
                  }}
                >
                  {/* Room Header */}
                  <div className="p-5 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                      <School className="w-6 h-6" />
                    </div>
                    <div className="flex-1">
                      <h3
                        className="font-black text-lg"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {room.name}
                      </h3>
                      {room.description && (
                        <p
                          className="text-sm font-medium mt-0.5"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          {room.description}
                        </p>
                      )}
                      <div
                        className="flex items-center gap-3 mt-2 text-xs font-bold"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        <span className="flex items-center gap-1">
                          <BookOpen className="w-3.5 h-3.5" />{' '}
                          {room.courses.length} دورات
                        </span>
                        <span className="flex items-center gap-1">
                          <GraduationCap className="w-3.5 h-3.5" />{' '}
                          {overallProgress}% مكتمل
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => setExpandedId(isExp ? null : room.id)}
                      className="px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold rounded-xl text-xs transition-colors"
                    >
                      {isExp ? 'إغلاق' : 'عرض الدورات'}
                    </button>
                  </div>

                  {/* Expanded - Courses */}
                  {isExp && (
                    <div
                      className="border-t p-5 space-y-4"
                      style={{
                        borderColor: 'var(--border-color)',
                        background: 'var(--bg-app)',
                      }}
                    >
                      {room.courses.length === 0 ? (
                        <p
                          className="text-center text-sm py-6"
                          style={{ color: 'var(--text-muted)' }}
                        >
                          لا توجد دورات مضافة لهذا الفصل بعد
                        </p>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {room.courses.map((course) => (
                            <div
                              key={course.id}
                              className="p-4 rounded-xl border hover:shadow-md transition cursor-pointer group flex items-start gap-3"
                              style={{
                                background: 'var(--bg-card)',
                                borderColor: 'var(--border-color)',
                              }}
                              onClick={() =>
                                navigate(`/student/course/${course.id}`)
                              }
                            >
                              <div className="w-14 h-14 rounded-lg bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center shrink-0 group-hover:scale-105 transition">
                                <Play className="w-6 h-6 text-blue-500 ml-0.5" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <h4
                                  className="font-black text-sm truncate"
                                  style={{ color: 'var(--text-primary)' }}
                                >
                                  {course.title}
                                </h4>
                                <p
                                  className="text-[10px] mt-1"
                                  style={{ color: 'var(--text-muted)' }}
                                >
                                  {course.lessonsCount} درس • {course.progress}%
                                  مكتمل
                                </p>
                                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden mt-2">
                                  <div
                                    className={`h-full ${
                                      course.progress >= 100
                                        ? 'bg-emerald-500'
                                        : 'bg-blue-500'
                                    } transition-all`}
                                    style={{ width: `${course.progress}%` }}
                                  />
                                </div>
                              </div>
                              {course.progress >= 100 && (
                                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
