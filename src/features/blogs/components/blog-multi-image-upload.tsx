"use client";

import { Plus, Trash2 } from "lucide-react";

import { EquipmentImageUpload } from "@/features/medical-equipment/components/equipment-image-upload";

type Props = {
  values: string[];
  disabled?: boolean;
  onChange: (values: string[]) => void;
};

export function BlogMultiImageUpload({ values, disabled, onChange }: Props) {
  const images = values.length > 0 ? values : [""];

  function updateAt(index: number, value: string) {
    const next = [...images];
    next[index] = value;
    onChange(next);
  }

  function removeAt(index: number) {
    const next = images.filter((_, itemIndex) => itemIndex !== index);
    onChange(next.length > 0 ? next : [""]);
  }

  return (
    <div className="space-y-4">
      {images.map((value, index) => (
        <div
          key={`blog-image-${index}`}
          className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4"
        >
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-semibold text-slate-800">
              Image {index + 1}
              {index === 0 ? (
                <span className="ml-2 rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                  Cover
                </span>
              ) : null}
            </p>
            {images.length > 1 ? (
              <button
                type="button"
                onClick={() => removeAt(index)}
                className="rounded-lg p-2 text-red-500 hover:bg-red-50"
              >
                <Trash2 size={16} />
              </button>
            ) : null}
          </div>
          <EquipmentImageUpload
            value={value}
            label="Image URL or file"
            description="Paste a URL or upload JPG, PNG, or WebP from this device."
            folder="blog-images"
            disabled={disabled}
            onChange={(nextValue) => updateAt(index, nextValue)}
          />
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...images, ""])}
        className="inline-flex h-10 items-center gap-2 rounded-xl border border-dashed border-blue-300 px-4 text-sm font-semibold text-blue-600 hover:bg-blue-50"
      >
        <Plus size={16} />
        Add image
      </button>
    </div>
  );
}
