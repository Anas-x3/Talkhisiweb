import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { Id } from "../../convex/_generated/dataModel";

interface SheetCardProps {
  sheet: any;
  onDownload: (sheetId: Id<"sheets">, fileUrl: string, fileName: string) => void;
  isLoading: boolean;
}

export function SheetCard({ sheet, onDownload, isLoading }: SheetCardProps) {
  const [showRating, setShowRating] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  
  const rateSheet = useMutation(api.ratings.rate);
  const userRating = useQuery(api.ratings.getUserRating, { sheetId: sheet._id });
  const ratings = useQuery(api.ratings.getBySheet, { sheetId: sheet._id });

  const handleRate = async () => {
    if (rating === 0) {
      toast.error("يرجى اختيار تقييم");
      return;
    }

    try {
      await rateSheet({
        sheetId: sheet._id,
        rating,
        comment: comment.trim() || undefined,
      });
      toast.success("تم إضافة التقييم بنجاح!");
      setShowRating(false);
      setRating(0);
      setComment("");
    } catch (error) {
      toast.error("حدث خطأ أثناء إضافة التقييم");
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const renderStars = (rating: number, interactive = false, onRate?: (rating: number) => void) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            onClick={() => interactive && onRate?.(star)}
            className={`text-lg ${
              star <= rating 
                ? "text-yellow-400" 
                : "text-gray-300"
            } ${interactive ? "hover:text-yellow-400 cursor-pointer" : ""}`}
            disabled={!interactive}
          >
            ⭐
          </button>
        ))}
      </div>
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
      <div className="space-y-4">
        {/* Header */}
        <div>
          <h3 className="font-semibold text-lg text-gray-900 mb-2">
            {sheet.title}
          </h3>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
              {sheet.subject?.name}
            </span>
            <span>•</span>
            <span>السنة {sheet.subject?.year}</span>
          </div>
        </div>

        {/* Description */}
        {sheet.description && (
          <p className="text-gray-600 text-sm line-clamp-2">
            {sheet.description}
          </p>
        )}

        {/* Tags */}
        {sheet.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {sheet.tags.map((tag: string, index: number) => (
              <span
                key={index}
                className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Stats */}
        <div className="flex items-center justify-between text-sm text-gray-600">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              {renderStars(sheet.rating)}
              <span>({sheet.ratingCount})</span>
            </div>
            <div className="flex items-center gap-1">
              <span>📥</span>
              <span>{sheet.downloads}</span>
            </div>
          </div>
          <div className="text-xs">
            {formatFileSize(sheet.fileSize)}
          </div>
        </div>

        {/* Uploader */}
        <div className="text-xs text-gray-500">
          رفع بواسطة: {sheet.uploader?.name || "مجهول"}
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <button
            onClick={() => onDownload(sheet._id, sheet.fileUrl, sheet.fileName)}
            disabled={isLoading || !sheet.fileUrl}
            className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
          >
            {isLoading ? "جاري التحميل..." : "تحميل"}
          </button>
          
          {!userRating && (
            <button
              onClick={() => setShowRating(!showRating)}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              ⭐
            </button>
          )}
        </div>

        {/* Rating Form */}
        {showRating && (
          <div className="border-t pt-4 space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                تقييمك:
              </label>
              {renderStars(rating, true, setRating)}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                تعليق (اختياري):
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                rows={2}
                placeholder="اكتب تعليقك هنا..."
              />
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={handleRate}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm"
              >
                إضافة التقييم
              </button>
              <button
                onClick={() => setShowRating(false)}
                className="bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400 transition-colors text-sm"
              >
                إلغاء
              </button>
            </div>
          </div>
        )}

        {/* User's existing rating */}
        {userRating && (
          <div className="border-t pt-4">
            <div className="text-sm text-gray-600 mb-2">تقييمك:</div>
            <div className="flex items-center gap-2">
              {renderStars(userRating.rating)}
              {userRating.comment && (
                <span className="text-sm text-gray-600">- {userRating.comment}</span>
              )}
            </div>
          </div>
        )}

        {/* Recent Comments */}
        {ratings && ratings.length > 0 && (
          <div className="border-t pt-4">
            <div className="text-sm font-medium text-gray-700 mb-2">
              التعليقات الأخيرة:
            </div>
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {ratings.slice(0, 3).map((rating) => (
                <div key={rating._id} className="text-xs bg-gray-50 p-2 rounded">
                  <div className="flex items-center gap-2 mb-1">
                    {renderStars(rating.rating)}
                    <span className="text-gray-600">
                      {rating.user?.name || "مجهول"}
                    </span>
                  </div>
                  {rating.comment && (
                    <p className="text-gray-700">{rating.comment}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
