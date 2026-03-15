import { useState } from "react";
import { UploadButton } from "@/lib/uploadthing";
import { HugeiconsIcon } from "@hugeicons/react";
import { UserIcon, Camera01Icon } from "@hugeicons/core-free-icons";

interface AvatarUploadProps {
  value?: string;
  onChange: (url: string) => void;
}

export function AvatarUpload({ value, onChange }: AvatarUploadProps) {
  const [isUploading, setIsUploading] = useState(false);

  return (
    <div className="flex flex-col items-center">
      <div className="relative group">
        {value ? (
          <img
            src={value}
            alt="User Profile"
            className="w-40 h-40 rounded-[2.5rem] object-cover shadow-2xl ring-4 ring-white"
          />
        ) : (
          <div className="w-40 h-40 rounded-[2.5rem] bg-slate-200 flex items-center justify-center shadow-2xl ring-4 ring-white">
            <HugeiconsIcon icon={UserIcon} className="text-slate-400 w-12 h-12" />
          </div>
        )}

        <div className="absolute -bottom-3 -right-3">
          <UploadButton
            endpoint="avatarUploader"
            onUploadBegin={() => setIsUploading(true)}
            onClientUploadComplete={(res) => {
              setIsUploading(false);
              if (res?.[0]) {
                onChange(res[0].url);
              }
            }}
            onUploadError={(error: Error) => {
              setIsUploading(false);
              console.error(error);
              alert("Upload failed. Please try again.");
            }}
            appearance={{
              button: "bg-white p-3 rounded-2xl shadow-xl border border-slate-100 text-indigo-600 hover:scale-110 transition-transform h-12 w-12 flex items-center justify-center",
              allowedContent: "hidden",
            }}
            content={{
              button: <HugeiconsIcon icon={Camera01Icon} className="w-6 h-6" />,
            }}
          />
        </div>

        {isUploading && (
          <div className="absolute inset-0 bg-white/60 rounded-[2.5rem] flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}
      </div>
    </div>
  );
}
