import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

interface SubjectFilterProps {
  selectedSubject: string | null;
  onSubjectChange: (subjectId: string | null) => void;
}

export function SubjectFilter({ selectedSubject, onSubjectChange }: SubjectFilterProps) {
  const subjects = useQuery(api.subjects.list);

  if (!subjects) {
    return (
      <div className="animate-pulse">
        <div className="h-12 bg-gray-200 rounded-lg"></div>
      </div>
    );
  }

  // Group subjects by year
  const subjectsByYear = subjects.reduce((acc, subject) => {
    if (!acc[subject.year]) {
      acc[subject.year] = [];
    }
    acc[subject.year].push(subject);
    return acc;
  }, {} as Record<number, typeof subjects>);

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        فلترة حسب المادة
      </label>
      <select
        value={selectedSubject || ""}
        onChange={(e) => onSubjectChange(e.target.value || null)}
        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
      >
        <option value="">جميع المواد</option>
        {Object.entries(subjectsByYear)
          .sort(([a], [b]) => Number(a) - Number(b))
          .map(([year, yearSubjects]) => (
            <optgroup key={year} label={`السنة ${year}`}>
              {yearSubjects
                .sort((a, b) => a.name.localeCompare(b.name, 'ar'))
                .map((subject) => (
                  <option key={subject._id} value={subject._id}>
                    {subject.name} ({subject.code})
                  </option>
                ))}
            </optgroup>
          ))}
      </select>
    </div>
  );
}
