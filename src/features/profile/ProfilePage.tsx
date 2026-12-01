
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import DashboardLayout from "../../components/layout/DashboardLayout";
import { updateProfile } from "../auth/auth.api";
import { setUser } from "../auth/authSlice";
import { uploadProfilePicture } from "../auth/auth.api";
import { Pencil, Save, X, Camera } from "lucide-react";

function ProfilePage() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);

  const [isDark, setIsDark] = useState(
    () => localStorage.getItem("theme") === "dark"
  );

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [name, setName] = useState(user?.name || "");
  const [age, setAge] = useState(
    user?.age !== undefined ? String(user.age) : ""
  );
  const [isUploading, setIsUploading] = useState(false);
  const handleUploadPicture = async (
  event: React.ChangeEvent<HTMLInputElement>
) => {
  const file = event.target.files?.[0];

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    toast.error("Please select a valid image");
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    toast.error("Image size must be less than 5MB");
    return;
  }

  try {
    setIsUploading(true);

    const response = await uploadProfilePicture(file);

    dispatch(setUser(response.user));

    toast.success("Profile picture updated successfully");
  } catch (error) {
    console.error("Upload profile picture error:", error);
    toast.error("Failed to upload profile picture");
  } finally {
    setIsUploading(false);
    event.target.value = "";
  }
};

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    localStorage.setItem("theme", isDark ? "dark" : "light");
  }, [isDark]);

  // Sync form fields when user data changes
  useEffect(() => {
    setName(user?.name || "");
    setAge(user?.age !== undefined ? String(user.age) : "");
  }, [user]);

  const handleToggleTheme = () => {
    setIsDark((prev) => !prev);
  };

  const handleCancel = () => {
    setName(user?.name || "");
    setAge(user?.age !== undefined ? String(user.age) : "");
    setIsEditing(false);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error("Name is required");
      return;
    }

    const parsedAge = age.trim() === "" ? undefined : Number(age);

    if (
      parsedAge !== undefined &&
      (!Number.isInteger(parsedAge) || parsedAge < 1 || parsedAge > 120)
    ) {
      toast.error("Please enter a valid age");
      return;
    }

    try {
      setIsSaving(true);

      const response = await updateProfile({
        name: name.trim(),
        ...(parsedAge !== undefined && { age: parsedAge }),
      });

      dispatch(setUser(response.data));
      setIsEditing(false);

      toast.success("Profile updated successfully");
    } catch (error) {
      console.error("Update profile error:", error);
      toast.error("Failed to update profile. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const userInitial = user?.name?.charAt(0).toUpperCase() || "U";

  return (
    <DashboardLayout
      isDark={isDark}
      onToggleTheme={handleToggleTheme}
    >
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold">My Profile</h1>
          <p className="mt-2 text-slate-500 dark:text-slate-400">
            View and manage your personal information.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-900">
          
{/* Profile Header */}
<div className="mb-8 flex flex-col items-center">
  <div className="group relative">
    {user?.profilePicture ? (
      <img
        src={`http://localhost:3000${user.profilePicture}`}
        alt="Profile"
        className="h-24 w-24 rounded-full object-cover"
      />
    ) : (
      <div className="flex h-24 w-24 items-center justify-center rounded-full bg-purple-100 text-3xl font-bold text-purple-700 dark:bg-purple-500/20 dark:text-purple-300">
        {userInitial}
      </div>
    )}

    <label
      className={`absolute bottom-0 right-0 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-purple-600 text-white transition hover:bg-purple-700 dark:border-slate-900 ${
        isUploading ? "cursor-not-allowed opacity-50" : ""
      }`}
      title="Change profile picture"
    >
      <Camera size={17} />

      <input
        type="file"
        accept="image/*"
        className="hidden"
        disabled={isUploading}
        onChange={handleUploadPicture}
      />
    </label>
  </div>

  {isUploading && (
    <p className="mt-2 text-sm text-purple-600">
      Uploading picture...
    </p>
  )}

  <h2 className="mt-4 text-xl font-semibold">
    {user?.name || "User"}
  </h2>

  <p className="text-sm text-slate-500 dark:text-slate-400">
    {user?.email || "No email available"}
  </p>
</div>


          {/* User Information */}
          <div className="space-y-5">
            {/* Full Name */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-500 dark:text-slate-400">
                Full Name
              </label>

              {isEditing ? (
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-purple-500 dark:border-slate-700 dark:bg-slate-800"
                />
              ) : (
                <div className="rounded-xl bg-slate-100 px-4 py-3 dark:bg-slate-800">
                  {user?.name || "Not available"}
                </div>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-500 dark:text-slate-400">
                Email Address
              </label>

              <div className="rounded-xl bg-slate-100 px-4 py-3 dark:bg-slate-800">
                {user?.email || "Not available"}
              </div>
            </div>

            {/* Age */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-500 dark:text-slate-400">
                Age
              </label>

              {isEditing ? (
                <input
                  type="number"
                  min="1"
                  max="120"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="Enter your age"
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-purple-500 dark:border-slate-700 dark:bg-slate-800"
                />
              ) : (
                <div className="rounded-xl bg-slate-100 px-4 py-3 dark:bg-slate-800">
                  {user?.age ?? "Not provided"}
                </div>
              )}
            </div>

            {/* Email Verification */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-500 dark:text-slate-400">
                Email Verification
              </label>

              <div className="rounded-xl bg-slate-100 px-4 py-3 dark:bg-slate-800">
                {user?.isVerified ? "Verified" : "Not verified"}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-8 flex justify-end gap-3">
            {isEditing ? (
              <>
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={isSaving}
                  className="flex items-center gap-2 rounded-xl border border-slate-300 px-5 py-3 font-medium transition hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:hover:bg-slate-800"
                >
                  <X size={18} />
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleSave}
                  disabled={isSaving}
                  className="flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-3 font-medium text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Save size={18} />
                  {isSaving ? "Saving..." : "Save Changes"}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-3 font-medium text-white transition hover:bg-purple-700"
              >
                <Pencil size={18} />
                Edit Profile
              </button>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default ProfilePage;
