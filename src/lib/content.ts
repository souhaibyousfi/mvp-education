export type YearKey = "1" | "2" | "3";

type LessonItem = {
  id: string;
  title: string;
  fileUrl: string;
};

type VideoItem = {
  id: string;
  title: string;
  videoUrl: string;
};

type LiveItem = {
  id: string;
  title: string;
  streamUrl: string;
};

type RecordedItem = {
  id: string;
  title: string;
  videoUrl: string;
};

export type YearContent = {
  id: YearKey;
  label: string;
  lessons: LessonItem[];
  videos: VideoItem[];
  live: LiveItem[];
  recorded: RecordedItem[];
};

const yearContentMap: Record<YearKey, YearContent> = {
  "1": {
    id: "1",
    label: "السنة الأولى ثانوي",
    lessons: [
      {
        id: "y1-l1",
        title: "درس تمهيدي - الجبر",
        fileUrl: "https://www.youtube.com/results?search_query=تلاوة+سورة+الفاتحة",
      },
      {
        id: "y1-l2",
        title: "درس تمهيدي - المتراجحات",
        fileUrl: "https://www.youtube.com/results?search_query=تلاوة+سورة+البقرة",
      },
    ],
    videos: [
      {
        id: "y1-v1",
        title: "فيديو شرح: أساسيات الجبر",
        videoUrl:
          "https://www.youtube.com/results?search_query=تلاوة+سورة+يس+ماهر+المعيقلي",
      },
      {
        id: "y1-v2",
        title: "فيديو شرح: حل تمارين موجهة",
        videoUrl:
          "https://www.youtube.com/results?search_query=تلاوة+سورة+الرحمن+عبدالرحمن+السديس",
      },
    ],
    live: [
      {
        id: "y1-live-1",
        title: "بث مباشر الأسبوع الحالي",
        streamUrl:
          "https://www.youtube.com/results?search_query=بث+مباشر+قران+كريم",
      },
    ],
    recorded: [
      {
        id: "y1-r1",
        title: "تسجيل بث: مراجعة الوحدة الأولى",
        videoUrl:
          "https://www.youtube.com/results?search_query=تلاوة+سورة+الكهف+يوم+الجمعة",
      },
    ],
  },
  "2": {
    id: "2",
    label: "السنة الثانية ثانوي",
    lessons: [
      {
        id: "y2-l1",
        title: "درس: الدوال",
        fileUrl: "https://www.youtube.com/results?search_query=تلاوة+سورة+مريم",
      },
      {
        id: "y2-l2",
        title: "درس: الإحصاء",
        fileUrl: "https://www.youtube.com/results?search_query=تلاوة+سورة+طه",
      },
    ],
    videos: [
      {
        id: "y2-v1",
        title: "فيديو شرح: الدوال التربيعية",
        videoUrl:
          "https://www.youtube.com/results?search_query=تلاوة+سورة+الملك+مشاري+العفاسي",
      },
      {
        id: "y2-v2",
        title: "فيديو شرح: تطبيقات الإحصاء",
        videoUrl:
          "https://www.youtube.com/results?search_query=تلاوة+سورة+الواقعة+ياسر+الدوسري",
      },
    ],
    live: [
      {
        id: "y2-live-1",
        title: "بث مباشر الأسبوع الحالي",
        streamUrl:
          "https://www.youtube.com/results?search_query=بث+حي+تلاوة+القران+الكريم",
      },
    ],
    recorded: [
      {
        id: "y2-r1",
        title: "تسجيل بث: تمارين تطبيقية",
        videoUrl:
          "https://www.youtube.com/results?search_query=تلاوة+سورة+يوسف+اسلام+صبحي",
      },
    ],
  },
  "3": {
    id: "3",
    label: "السنة الثالثة ثانوي",
    lessons: [
      {
        id: "y3-l1",
        title: "درس: النهايات",
        fileUrl: "https://www.youtube.com/results?search_query=تلاوة+سورة+الكهف",
      },
      {
        id: "y3-l2",
        title: "درس: التكامل",
        fileUrl: "https://www.youtube.com/results?search_query=تلاوة+سورة+الانبياء",
      },
    ],
    videos: [
      {
        id: "y3-v1",
        title: "فيديو شرح: النهايات خطوة بخطوة",
        videoUrl:
          "https://www.youtube.com/results?search_query=تلاوة+سورة+ق+الشيخ+الحصري",
      },
      {
        id: "y3-v2",
        title: "فيديو شرح: حل بكالوريا",
        videoUrl:
          "https://www.youtube.com/results?search_query=تلاوة+سورة+النبأ+الشيخ+المنشاوي",
      },
    ],
    live: [
      {
        id: "y3-live-1",
        title: "بث مباشر الأسبوع الحالي",
        streamUrl:
          "https://www.youtube.com/results?search_query=بث+مباشر+تلاوة+القران",
      },
    ],
    recorded: [
      {
        id: "y3-r1",
        title: "تسجيل بث: مراجعة نهائية",
        videoUrl:
          "https://www.youtube.com/results?search_query=تلاوة+سورة+الملك+قبل+النوم",
      },
    ],
  },
};

export const yearCards = [
  { id: "1" as const, label: "السنة الأولى" },
  { id: "2" as const, label: "السنة الثانية" },
  { id: "3" as const, label: "السنة الثالثة" },
];

export function getYearContent(year: string) {
  if (year === "1" || year === "2" || year === "3") {
    return yearContentMap[year];
  }

  return null;
}
