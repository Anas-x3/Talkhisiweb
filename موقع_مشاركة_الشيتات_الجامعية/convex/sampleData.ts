import { mutation } from "./_generated/server";
import { v } from "convex/values";

export const addSampleSubjects = mutation({
  args: {},
  handler: async (ctx) => {
    // Check if subjects already exist
    const existingSubjects = await ctx.db.query("subjects").take(1);
    if (existingSubjects.length > 0) {
      return "المواد موجودة بالفعل";
    }

    const subjects = [
      // السنة الأولى
      { name: "الرياضيات 1", code: "MATH101", year: 1, semester: 1, department: "عام" },
      { name: "الفيزياء 1", code: "PHYS101", year: 1, semester: 1, department: "عام" },
      { name: "الكيمياء العامة", code: "CHEM101", year: 1, semester: 1, department: "عام" },
      { name: "اللغة الإنجليزية", code: "ENG101", year: 1, semester: 1, department: "عام" },
      { name: "مقدمة في الحاسوب", code: "CS101", year: 1, semester: 1, department: "حاسوب" },
      
      { name: "الرياضيات 2", code: "MATH102", year: 1, semester: 2, department: "عام" },
      { name: "الفيزياء 2", code: "PHYS102", year: 1, semester: 2, department: "عام" },
      { name: "الكيمياء التحليلية", code: "CHEM102", year: 1, semester: 2, department: "عام" },
      { name: "مهارات الاتصال", code: "COMM101", year: 1, semester: 2, department: "عام" },
      
      // السنة الثانية
      { name: "الرياضيات المتقدمة", code: "MATH201", year: 2, semester: 1, department: "رياضيات" },
      { name: "البرمجة 1", code: "CS201", year: 2, semester: 1, department: "حاسوب" },
      { name: "الإحصاء", code: "STAT201", year: 2, semester: 1, department: "رياضيات" },
      { name: "الفيزياء الحديثة", code: "PHYS201", year: 2, semester: 1, department: "فيزياء" },
      
      { name: "البرمجة 2", code: "CS202", year: 2, semester: 2, department: "حاسوب" },
      { name: "هياكل البيانات", code: "CS203", year: 2, semester: 2, department: "حاسوب" },
      { name: "الجبر الخطي", code: "MATH202", year: 2, semester: 2, department: "رياضيات" },
      
      // السنة الثالثة
      { name: "قواعد البيانات", code: "CS301", year: 3, semester: 1, department: "حاسوب" },
      { name: "الخوارزميات", code: "CS302", year: 3, semester: 1, department: "حاسوب" },
      { name: "نظم التشغيل", code: "CS303", year: 3, semester: 1, department: "حاسوب" },
      { name: "الشبكات", code: "CS304", year: 3, semester: 1, department: "حاسوب" },
      
      { name: "هندسة البرمجيات", code: "CS305", year: 3, semester: 2, department: "حاسوب" },
      { name: "الذكاء الاصطناعي", code: "CS306", year: 3, semester: 2, department: "حاسوب" },
      { name: "أمن المعلومات", code: "CS307", year: 3, semester: 2, department: "حاسوب" },
      
      // السنة الرابعة
      { name: "مشروع التخرج 1", code: "CS401", year: 4, semester: 1, department: "حاسوب" },
      { name: "تطوير الويب", code: "CS402", year: 4, semester: 1, department: "حاسوب" },
      { name: "تطوير التطبيقات المحمولة", code: "CS403", year: 4, semester: 1, department: "حاسوب" },
      
      { name: "مشروع التخرج 2", code: "CS404", year: 4, semester: 2, department: "حاسوب" },
      { name: "إدارة المشاريع", code: "MGT401", year: 4, semester: 2, department: "إدارة" },
    ];

    for (const subject of subjects) {
      await ctx.db.insert("subjects", subject);
    }

    return `تم إضافة ${subjects.length} مادة بنجاح`;
  },
});
