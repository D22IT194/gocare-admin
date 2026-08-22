"use client";

import { ShoppingBag } from "lucide-react";
import { NotificationImageUpload } from "./notification-image-upload";
import type { NotificationAffiliateProduct } from "../types/notification";

type Props = {
  value: NotificationAffiliateProduct | null | undefined;
  onChange: (value: NotificationAffiliateProduct | null) => void;
  disabled?: boolean;
};

export function NotificationAffiliateSection({
  value,
  onChange,
  disabled = false,
}: Props) {
  const isEnabled = Boolean(value);

  const handleToggle = (checked: boolean) => {
    if (checked) {
      onChange({
        title: "",
        description: "",
        imageUrl: "",
        productUrl: "",
        affiliateUrl: "",
        buttonText: "Buy Now",
        price: "",
        isActive: true,
      });
    } else {
      onChange(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={isEnabled}
            disabled={disabled}
            onChange={(e) => handleToggle(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
          />
          <span className="text-sm font-semibold text-slate-800">
            Attach affiliate product or promotional button
          </span>
        </label>
        {isEnabled ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
            <ShoppingBag size={12} />
            Attached
          </span>
        ) : null}
      </div>

      {isEnabled && value ? (
        <div className="space-y-4 rounded-2xl border border-blue-100 bg-blue-50/40 p-4 sm:p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Product / Offer title <span className="text-red-500">*</span>
              </label>
              <input
                value={value.title}
                disabled={disabled}
                onChange={(e) =>
                  onChange({
                    ...value,
                    title: e.target.value,
                  })
                }
                placeholder="e.g. Digital Blood Pressure Monitor"
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Price / Offer text (optional)
              </label>
              <input
                value={value.price ?? ""}
                disabled={disabled}
                onChange={(e) =>
                  onChange({
                    ...value,
                    price: e.target.value,
                  })
                }
                placeholder="e.g. ₹999 or Flat 25% Off"
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Short description
            </label>
            <input
              value={value.description ?? ""}
              disabled={disabled}
              onChange={(e) =>
                onChange({
                  ...value,
                  description: e.target.value,
                })
              }
              placeholder="e.g. Certified medical-grade accuracy. Free home delivery."
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Affiliate / Product purchase link
              </label>
              <input
                type="url"
                value={value.affiliateUrl || value.productUrl || ""}
                disabled={disabled}
                onChange={(e) =>
                  onChange({
                    ...value,
                    affiliateUrl: e.target.value,
                    productUrl: e.target.value,
                  })
                }
                placeholder="https://affiliate.example.com/product/123"
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Button text
              </label>
              <input
                value={value.buttonText ?? "Buy Now"}
                disabled={disabled}
                onChange={(e) =>
                  onChange({
                    ...value,
                    buttonText: e.target.value,
                  })
                }
                placeholder="e.g. Buy Now, Order Online, Claim Offer"
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <NotificationImageUpload
              value={value.imageUrl ?? ""}
              onChange={(imgUrl) =>
                onChange({
                  ...value,
                  imageUrl: imgUrl,
                })
              }
              disabled={disabled}
              label="Product photo"
              description="Shown on the affiliate card inside the notification."
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
