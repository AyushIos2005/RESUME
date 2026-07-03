import React, { useEffect, useState } from "react";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Globe,
  BriefcaseBusiness,
} from "lucide-react";

const PersonalinfoForm = ({
  data = {},
  onChange,
  removeBackground,
  setRemoveBackground,
}) => {
  const [preview, setPreview] = useState(null);
  const [errors, setErrors] = useState({});

  const personal = data.personal_info || {};

  // ✅ HANDLE CHANGE (SAFE + CLEAN)
  const handleChange = (field, value) => {
    onChange({
      ...data,
      personal_info: {
        ...personal,
        [field]: value,
      },
    });

    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  // ✅ VALIDATION (SAFE)
  const validateField = (field, value) => {
    let error = "";

    if (field === "full_name" && !value?.trim()) {
      error = "Full name is required";
    }

    if (field === "email") {
      if (!value?.trim()) error = "Email is required";
      else if (!/\S+@\S+\.\S+/.test(value))
        error = "Invalid email";
    }

    setErrors((prev) => ({ ...prev, [field]: error }));
  };

  // ✅ IMAGE PREVIEW (FIXED)
  useEffect(() => {
    if (!personal.image) {
      setPreview(null); // 🔥 important reset
      return;
    }

    if (typeof personal.image === "string") {
      setPreview(personal.image);
      return;
    }

    const url = URL.createObjectURL(personal.image);
    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [personal.image]);

  const fields = [
    { key: "full_name", label: "Full Name", icon: User },
    { key: "email", label: "Email", icon: Mail },
    { key: "phone", label: "Phone", icon: Phone },
    { key: "city", label: "City", icon: MapPin },
    { key: "country", label: "Country", icon: MapPin },
    { key: "profession", label: "Profession", icon: BriefcaseBusiness },
    { key: "linkedin", label: "LinkedIn", icon: Globe },
    { key: "website", label: "Website", icon: Globe },
  ];

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div>
        <h3 className="text-lg font-semibold">Personal Information</h3>
        <p className="text-sm text-gray-500">
          Fill your basic details
        </p>
      </div>

      {/* IMAGE */}
      <div className="flex items-center gap-4">
        <div className="relative group">
          <label className="cursor-pointer">
            {preview ? (
              <img
                src={preview}
                alt="user"
                className="w-16 h-16 rounded-full object-cover ring-2 ring-gray-300"
              />
            ) : (
              <div className="w-16 h-16 flex items-center justify-center border rounded-full text-gray-400">
                <User className="size-6" />
              </div>
            )}
            <input
              type="file"
              accept="image/png, image/jpeg"
              className="hidden"
              onChange={(e) =>
                handleChange("image", e.target.files?.[0] || null)
              }
            />
          </label>

          {preview && (
            <button
              onClick={() => handleChange("image", null)}
              className="absolute -top-2 -right-2 bg-red-500 text-white text-xs px-1 rounded-full hidden group-hover:block"
            >
              ✕
            </button>
          )}
        </div>

        <div>
          <p className="text-sm text-gray-600">
            Upload profile photo
          </p>

          {typeof personal.image === "object" && (
            <label className="flex items-center gap-2 mt-2 cursor-pointer">
              <input
                type="checkbox"
                checked={removeBackground}
                onChange={() =>
                  setRemoveBackground((prev) => !prev)
                }
              />
              <span className="text-sm text-gray-600">
                Remove Background
              </span>
            </label>
          )}
        </div>
      </div>

      {/* FORM */}
      <div className="grid grid-cols-2 gap-4">
        {fields.map((field) => {
          const Icon = field.icon;

          return (
            <div
              key={field.key}
              className={`flex flex-col ${
                ["email", "linkedin", "website"].includes(field.key)
                  ? "col-span-2"
                  : ""
              }`}
            >
              <div
                className={`flex items-center gap-2 border px-3 py-2 rounded-lg bg-white shadow-sm ${
                  errors[field.key]
                    ? "border-red-500"
                    : "focus-within:ring-2 focus-within:ring-indigo-400"
                }`}
              >
                <Icon className="size-4 text-gray-400" />

                <input
                  type="text"
                  placeholder={field.label}
                  value={personal[field.key] || ""}
                  onChange={(e) =>
                    handleChange(field.key, e.target.value)
                  }
                  onBlur={(e) =>
                    validateField(field.key, e.target.value)
                  }
                  className="w-full outline-none text-sm bg-transparent"
                />
              </div>

              {errors[field.key] && (
                <p className="text-xs text-red-500 mt-1">
                  {errors[field.key]}
                </p>
              )}
            </div>
          );
        })}
      </div>

    </div>
  );
};

export default PersonalinfoForm;