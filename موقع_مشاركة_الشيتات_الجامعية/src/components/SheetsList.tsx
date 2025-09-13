import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useState } from "react";
import { toast } from "sonner";
import { SheetCard } from "./SheetCard";
import { Id } from "../../convex/_generated/dataModel";

interface SheetsListProps {
  selectedSubject: string | null;
  searchTerm: string;
}

export function SheetsList({ selectedSubject, searchTerm }: SheetsListProps) {
  const [isLoading, setIsLoading] = useState(false);

  // Use search query if there's a search term, otherwise use regular list
  const sheets = useQuery(
    searchTerm.trim() 
      ? api.sheets.search 
      : api.sheets.list,
    searchTerm.trim()
      ? {
          searchTerm: searchTerm.trim(),
          subjectId: selectedSubject ? (selectedSubject as Id<"subjects">) : undefined,
        }
      : {
          subjectId: selectedSubject ? (selectedSubject as Id<"subjects">) : undefined,
          limit: 20,
        }
  );

  const incrementDownloads = useMutation(api.sheets.incrementDownloads);

  const handleDownload = async (sheetId: Id<"sheets">, fileUrl: string, fileName: string) => {
    try {
      setIsLoading(true);
      
      // Increment download count
      await incrementDownloads({ sheetId });
      
      // Download the file
      const link = document.createElement('a');
      link.href = fileUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success("تم تحميل الملف بنجاح!");
    } catch (error) {
      toast.error("حدث خطأ أثناء التحميل");
      console.error("Download error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (sheets === undefined) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (sheets.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">📄</div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">
          {searchTerm ? "لا توجد نتائج للبحث" : "لا توجد شيتات متاحة"}
        </h3>
        <p className="text-gray-600">
          {searchTerm 
            ? "جرب البحث بكلمات مختلفة أو قم بإزالة الفلاتر"
            : "كن أول من يرفع شيت في هذا القسم!"
          }
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-gray-900">
          {searchTerm ? `نتائج البحث (${sheets.length})` : `الشيتات المتاحة (${sheets.length})`}
        </h2>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {sheets.map((sheet) => (
          <SheetCard
            key={sheet._id}
            sheet={sheet}
            onDownload={handleDownload}
            isLoading={isLoading}
          />
        ))}
      </div>
    </div>
  );
}
