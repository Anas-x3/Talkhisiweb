import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignInForm } from "./SignInForm";
import { SignOutButton } from "./SignOutButton";
import { Toaster } from "sonner";
import { useState } from "react";
import { SheetsList } from "./components/SheetsList";
import { UploadSheet } from "./components/UploadSheet";
import { SubjectFilter } from "./components/SubjectFilter";
import { SearchBar } from "./components/SearchBar";
import { useMutation } from "convex/react";
import { toast } from "sonner";

export default function App() {
  const [activeTab, setActiveTab] = useState<"browse" | "upload">("browse");
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const addSampleSubjects = useMutation(api.sampleData.addSampleSubjects);

  const handleAddSampleData = async () => {
    try {
      const result = await addSampleSubjects();
      toast.success(result);
    } catch (error) {
      toast.error("حدث خطأ أثناء إضافة المواد");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <header className="sticky top-0 z-10 bg-white/90 backdrop-blur-sm border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <h1 className="text-2xl font-bold text-blue-600">📚 شيتات الكلية</h1>
              <div className="hidden md:flex gap-2">
                <button
                  onClick={() => setActiveTab("browse")}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    activeTab === "browse"
                      ? "bg-blue-100 text-blue-700"
                      : "text-gray-600 hover:text-blue-600"
                  }`}
                >
                  تصفح الشيتات
                </button>
                <Authenticated>
                  <button
                    onClick={() => setActiveTab("upload")}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                      activeTab === "upload"
                        ? "bg-blue-100 text-blue-700"
                        : "text-gray-600 hover:text-blue-600"
                    }`}
                  >
                    رفع شيت جديد
                  </button>
                </Authenticated>
                <Authenticated>
                  <button
                    onClick={handleAddSampleData}
                    className="px-3 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    إضافة المواد
                  </button>
                </Authenticated>
              </div>
            </div>
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Unauthenticated>
          <div className="max-w-md mx-auto mt-20 p-6">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                مرحباً بك في شيتات الكلية
              </h2>
              <p className="text-gray-600">
                منصة مشاركة أوراق الغش والملخصات بين الطلاب
              </p>
            </div>
            <SignInForm />
          </div>
        </Unauthenticated>

        <Authenticated>
          <div className="max-w-7xl mx-auto px-4 py-6">
            {/* Mobile Tab Selector */}
            <div className="md:hidden mb-6">
              <div className="flex bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setActiveTab("browse")}
                  className={`flex-1 py-2 px-4 rounded-md font-medium transition-colors ${
                    activeTab === "browse"
                      ? "bg-white text-blue-600 shadow-sm"
                      : "text-gray-600"
                  }`}
                >
                  تصفح الشيتات
                </button>
                <button
                  onClick={() => setActiveTab("upload")}
                  className={`flex-1 py-2 px-4 rounded-md font-medium transition-colors ${
                    activeTab === "upload"
                      ? "bg-white text-blue-600 shadow-sm"
                      : "text-gray-600"
                  }`}
                >
                  رفع شيت
                </button>
              </div>
            </div>

            {activeTab === "browse" ? (
              <div className="space-y-6">
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1">
                    <SearchBar 
                      searchTerm={searchTerm}
                      onSearchChange={setSearchTerm}
                    />
                  </div>
                  <div className="md:w-64">
                    <SubjectFilter
                      selectedSubject={selectedSubject}
                      onSubjectChange={setSelectedSubject}
                    />
                  </div>
                </div>
                <SheetsList 
                  selectedSubject={selectedSubject}
                  searchTerm={searchTerm}
                />
              </div>
            ) : (
              <UploadSheet />
            )}
          </div>
        </Authenticated>
      </main>
      <Toaster />
    </div>
  );
}
